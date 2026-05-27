# SecureVote Model + Service Class Diagram

This diagram combines:
- model/entity attributes from the domain layer
- actual business methods from the service layer
- associations showing which services operate on which models

```mermaid
classDiagram
direction LR

class User {
  +Integer id
  +String name
  +String email
  +String password
  +LocalDate dob
  +String gender
  +Integer houseNo
  +String street
  +String postalCode
  +String city
  +String state
  +String country
  +String phone
  +String aadharNo
  +String panNo
  +RoleType role
  +Location constituency
  +String profileImageUrl
  +String resetPasswordToken
  +LocalDateTime resetPasswordExpire
  +LocalDateTime createdAt
  +LocalDateTime updatedAt
}

class Location {
  +Integer id
  +String name
  +LocationType type
  +Location parent
}

class Candidate {
  +Integer id
  +User userId
  +LocalDateTime createdAt
  +LocalDateTime updatedAt
}

class Party {
  +Integer id
  +String partyName
  +LocalDateTime createdAt
  +LocalDateTime updatedAt
}

class Election {
  +Integer id
  +String electionName
  +LocalDateTime startDate
  +LocalDateTime endDate
  +LocalDateTime createdAt
  +LocalDateTime updatedAt
}

class CandidateElection {
  +Integer id
  +Candidate candidateId
  +Election electionId
  +Location constituency
  +Party partyId
  +LocalDateTime createdAt
  +LocalDateTime updatedAt
}

class Vote {
  +Integer id
  +Election electionId
  +Location constituency
  +User userId
  +Candidate candidateId
  +LocalDateTime voteTime
}

class ElectionResult {
  +Integer id
  +Election election
  +Location constituency
  +Candidate candidate
  +Party party
  +Integer totalVotes
  +LocalDateTime declaredAt
}

class RevokedToken {
  +Integer id
  +String token
  +LocalDateTime revokedAt
  +LocalDateTime expiresAt
}

class RoleType {
  <<enumeration>>
}

class LocationType {
  <<enumeration>>
}

class AuthService {
  +AuthResponse signup(UserRequest userRequest, MultipartFile file)
  +AuthResponse login(LoginRequest loginRequest)
  +String issueToken(String email)
  +LogoutResponse logout(String authorizationHeader)
  +String sendResetLink(String email)
  +String verifyResetToken(String token)
  +String resetPassword(String token, String newPassword)
}

class UserService {
  +List~User~ getUsers()
  +User getUserById(Integer id)
}

class LocationService {
  +Location createLocation(LocationRequest dto)
  +List~Location~ getAllConstituencies()
  +List~Location~ getLocationsByParentId(Integer parentId)
}

class PartyService {
  +List~Party~ getParty()
  +Party createParty(PartyRequest dto)
  +Party getPartyById(Integer id)
  +Party updatePartyById(Integer id, PartyRequest dto)
}

class ElectionService {
  +Election createElection(ElectionRequest dto)
  +List~Election~ getAllActiveElections()
  +Election getElectionById(Integer id)
}

class CandidateService {
  +Candidate createCandidate(CandidateRequest dto)
}

class CandidateElectionService {
  +CandidateElection registerCandidateForElection(CandidateElectionRequest dto)
  +List~CandidateResponse~ getCandidatesForUser(Integer electionId, Integer userId)
  +List~CandidateResponse~ getCandidatesByElectionId(Integer electionId)
}

class VoteService {
  +Vote castVote(VoteRequest dto)
}

class ElectionResultService {
  +void declareResult(Integer electionId)
  +ElectionResultFinal getElectionResults(Integer electionId)
}

class JwtService {
  +String generateToken(User user)
  +String extractTokenFromHeader(String authorizationHeader)
  +boolean isTokenValid(String token)
  +LocalDateTime extractExpiration(String token)
}

class EmailService {
  +void sendHtmlEmail(String to, String subject, String htmlContent)
}

class CloudinaryService {
  +String uploadImage(MultipartFile file)
}

User --> RoleType : role
User --> Location : constituency
Location --> LocationType : type
Location --> Location : parent
Candidate --> User : userId
CandidateElection --> Candidate : candidateId
CandidateElection --> Election : electionId
CandidateElection --> Location : constituency
CandidateElection --> Party : partyId
Vote --> Election : electionId
Vote --> Location : constituency
Vote --> User : userId
Vote --> Candidate : candidateId
ElectionResult --> Election : election
ElectionResult --> Location : constituency
ElectionResult --> Candidate : candidate
ElectionResult --> Party : party

AuthService ..> User : creates/authenticates
AuthService ..> Location : assigns constituency
AuthService ..> RevokedToken : stores logout token
AuthService ..> JwtService : issues tokens
AuthService ..> CloudinaryService : uploads profile image
AuthService ..> EmailService : sends emails

UserService ..> User : reads
LocationService ..> Location : creates/reads
PartyService ..> Party : creates/reads/updates
ElectionService ..> Election : creates/reads
CandidateService ..> Candidate : creates
CandidateService ..> User : validates owner
CandidateElectionService ..> CandidateElection : creates/reads
CandidateElectionService ..> Candidate : validates
CandidateElectionService ..> Election : validates
CandidateElectionService ..> Location : validates constituency
CandidateElectionService ..> Party : validates party
CandidateElectionService ..> User : resolves voter constituency
VoteService ..> Vote : creates
VoteService ..> User : validates voter
VoteService ..> Candidate : validates candidate
VoteService ..> Election : validates election
VoteService ..> Location : validates constituency
ElectionResultService ..> ElectionResult : creates/reads
ElectionResultService ..> Vote : aggregates
ElectionResultService ..> Election : validates
ElectionResultService ..> Candidate : resolves winner
ElectionResultService ..> Location : resolves constituency
ElectionResultService ..> Party : resolves party
JwtService ..> User : reads claims source
```

## Reading Guide

- Left side classes are your domain entities.
- Right side classes are the service layer methods that operate on those entities.
- Dashed arrows from services to models show usage, not persistence mapping.
- Solid arrows between model classes show actual entity relationships.
