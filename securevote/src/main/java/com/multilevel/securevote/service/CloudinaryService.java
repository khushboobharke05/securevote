package com.multilevel.securevote.service;

import com.cloudinary.Cloudinary;
import com.cloudinary.utils.ObjectUtils;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;
import org.springframework.web.multipart.MultipartFile;

import java.util.Base64;
import java.util.Map;

@Service
public class CloudinaryService {

    @Autowired
    private Cloudinary cloudinary;

    public String uploadImage(MultipartFile file) {
        try {
            // Convert to base64 (same as MERN)
            String b64 = Base64.getEncoder().encodeToString(file.getBytes());

            String dataUri = "data:" + file.getContentType() + ";base64," + b64;

            Map uploadResult = cloudinary.uploader().upload(
                    dataUri,
                    ObjectUtils.asMap("resource_type", "auto")
            );

            return uploadResult.get("secure_url").toString();

        } catch (Exception e) {
            throw new RuntimeException("Image upload failed");
        }
    }
}
