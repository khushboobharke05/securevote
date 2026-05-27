package com.multilevel.securevote.service;

import com.fasterxml.jackson.core.JsonProcessingException;
import com.fasterxml.jackson.databind.ObjectMapper;
import com.multilevel.securevote.dto.VotePayload;
import com.multilevel.securevote.exception.VoteIntegrityException;
import com.multilevel.securevote.model.Vote;
import org.apache.commons.codec.binary.Hex;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.stereotype.Service;

import javax.crypto.Cipher;
import javax.crypto.Mac;
import javax.crypto.spec.GCMParameterSpec;
import javax.crypto.spec.SecretKeySpec;
import java.nio.charset.StandardCharsets;
import java.security.GeneralSecurityException;
import java.security.MessageDigest;
import java.security.SecureRandom;
import java.util.Base64;

@Service
public class VoteSecurityService {

    private static final String HMAC_ALGORITHM = "HmacSHA256";
    private static final String ENCRYPTION_ALGORITHM = "AES/GCM/NoPadding";
    private static final int GCM_TAG_LENGTH_BITS = 128;
    private static final int GCM_IV_LENGTH_BYTES = 12;
    private final SecretKeySpec encryptionKey;
    private final SecretKeySpec signingKey;
    private final SecureRandom secureRandom = new SecureRandom();
    private final ObjectMapper objectMapper;

    public VoteSecurityService(
            ObjectMapper objectMapper,
            @Value("${app.vote.encryption-secret}") String encryptionSecret,
            @Value("${app.vote.signing-secret}") String signingSecret
    ) {
        this.objectMapper = objectMapper;
        this.encryptionKey = new SecretKeySpec(deriveKey(encryptionSecret, "vote-encryption"), "AES");
        this.signingKey = new SecretKeySpec(deriveKey(signingSecret, "vote-signing"), HMAC_ALGORITHM);
    }

    public void sealVote(Vote vote, VotePayload payload) {
        validatePayload(vote, payload);
        String canonicalPayload = serializePayload(payload);
        vote.setEncryptedPayload(encrypt(canonicalPayload));
        vote.setRecordSignature(sign(canonicalPayload));
    }

    public VotePayload verifyAndDecrypt(Vote vote) {
        if (vote.getElectionId() == null || vote.getConstituencyId() == null || vote.getVoteTime() == null || vote.getVoterElectionHash() == null
                || vote.getEncryptedPayload() == null || vote.getRecordSignature() == null) {
            throw new VoteIntegrityException("Vote record is missing security metadata");
        }

        String decryptedPayload = decrypt(vote.getEncryptedPayload());
        String expectedSignature = sign(decryptedPayload);
        if (!MessageDigest.isEqual(
                expectedSignature.getBytes(StandardCharsets.UTF_8),
                vote.getRecordSignature().getBytes(StandardCharsets.UTF_8))) {
            throw new VoteIntegrityException("Vote record failed integrity verification");
        }

        VotePayload payload = deserializePayload(decryptedPayload);
        if (!payload.getElectionId().equals(vote.getElectionId())) {
            throw new VoteIntegrityException("Vote record election metadata does not match encrypted vote data");
        }
        if (!payload.getConstituencyId().equals(vote.getConstituencyId())) {
            throw new VoteIntegrityException("Vote record constituency metadata does not match encrypted vote data");
        }
//        if (!payload.getVoteTime().equals(vote.getVoteTime())) {
//            throw new VoteIntegrityException("Vote record timestamp metadata does not match encrypted vote data");
//        }
        String expectedHash = buildVoterElectionHash(payload.getUserId(), payload.getElectionId());
        if (!expectedHash.equals(vote.getVoterElectionHash())) {
            throw new VoteIntegrityException("Vote record voter hash does not match encrypted vote data");
        }
        return payload;
    }

    public String buildVoterElectionHash(Integer userId, Integer electionId) {
        return sign(userId + ":" + electionId);
    }

    private void validatePayload(Vote vote, VotePayload payload) {
        if (vote.getElectionId() == null || vote.getVoteTime() == null || vote.getVoterElectionHash() == null
                || payload.getElectionId() == null || payload.getConstituencyId() == null || payload.getUserId() == null
                || payload.getCandidateId() == null || payload.getVoteTime() == null) {
            throw new VoteIntegrityException("Vote record is incomplete and cannot be secured");
        }
        if (!vote.getElectionId().equals(payload.getElectionId())) {
            throw new VoteIntegrityException("Vote record election metadata does not match payload");
        }
        if (!vote.getVoteTime().equals(payload.getVoteTime())) {
            throw new VoteIntegrityException("Vote record timestamp metadata does not match payload");
        }
        String expectedHash = buildVoterElectionHash(payload.getUserId(), payload.getElectionId());
        if (!expectedHash.equals(vote.getVoterElectionHash())) {
            throw new VoteIntegrityException("Vote record voter hash does not match payload");
        }
    }

    private String serializePayload(VotePayload payload) {
        try {
            return objectMapper.writeValueAsString(payload);
        } catch (JsonProcessingException ex) {
            throw new VoteIntegrityException("Failed to serialize vote payload");
        }
    }

    private VotePayload deserializePayload(String payload) {
        try {
            return objectMapper.readValue(payload, VotePayload.class);
        } catch (JsonProcessingException ex) {
            throw new VoteIntegrityException("Failed to deserialize vote payload");
        }
    }

    private String sign(String payload) {
        try {
            Mac mac = Mac.getInstance(HMAC_ALGORITHM);
            mac.init(signingKey);
            return Hex.encodeHexString(mac.doFinal(payload.getBytes(StandardCharsets.UTF_8)));
        } catch (GeneralSecurityException ex) {
            throw new VoteIntegrityException("Failed to sign vote payload");
        }
    }

    private String encrypt(String payload) {
        try {
            byte[] iv = new byte[GCM_IV_LENGTH_BYTES];
            secureRandom.nextBytes(iv);

            Cipher cipher = Cipher.getInstance(ENCRYPTION_ALGORITHM);
            cipher.init(Cipher.ENCRYPT_MODE, encryptionKey, new GCMParameterSpec(GCM_TAG_LENGTH_BITS, iv));
            byte[] encrypted = cipher.doFinal(payload.getBytes(StandardCharsets.UTF_8));

            byte[] combined = new byte[iv.length + encrypted.length];
            System.arraycopy(iv, 0, combined, 0, iv.length);
            System.arraycopy(encrypted, 0, combined, iv.length, encrypted.length);
            return Base64.getEncoder().encodeToString(combined);
        } catch (GeneralSecurityException ex) {
            throw new VoteIntegrityException("Failed to encrypt vote payload");
        }
    }

    private String decrypt(String encryptedPayload) {
        try {
            byte[] combined = Base64.getDecoder().decode(encryptedPayload);
            if (combined.length <= GCM_IV_LENGTH_BYTES) {
                throw new VoteIntegrityException("Encrypted vote payload is invalid");
            }

            byte[] iv = new byte[GCM_IV_LENGTH_BYTES];
            byte[] ciphertext = new byte[combined.length - GCM_IV_LENGTH_BYTES];
            System.arraycopy(combined, 0, iv, 0, iv.length);
            System.arraycopy(combined, iv.length, ciphertext, 0, ciphertext.length);

            Cipher cipher = Cipher.getInstance(ENCRYPTION_ALGORITHM);
            cipher.init(Cipher.DECRYPT_MODE, encryptionKey, new GCMParameterSpec(GCM_TAG_LENGTH_BITS, iv));
            return new String(cipher.doFinal(ciphertext), StandardCharsets.UTF_8);
        } catch (GeneralSecurityException | IllegalArgumentException ex) {
            throw new VoteIntegrityException("Failed to decrypt vote payload");
        }
    }

    private byte[] deriveKey(String secret, String context) {
        try {
            MessageDigest digest = MessageDigest.getInstance("SHA-256");
            return digest.digest((context + ":" + secret).getBytes(StandardCharsets.UTF_8));
        } catch (GeneralSecurityException ex) {
            throw new IllegalStateException("Failed to derive vote security key", ex);
        }
    }
}
