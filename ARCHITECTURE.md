# SYSTEM ARCHITECTURE

## Database

MongoDB

---

# Collections

## users

* _id
* email
* passwordHash
* role
* status
* emailVerified
* createdAt
* updatedAt

---

## participant_profiles

* userId
* fullName
* phone
* address
* city
* province
* university
* major
* semester
* gpa
* skills[]
* experiences[]
* portfolioLinks[]
* completionPercentage

Relation:

participant_profiles.userId → users._id

---

## companies

* userId
* companyName
* slug
* website
* logo
* description
* address
* verificationStatus
* verifiedBy
* verifiedAt

Relation:

companies.userId → users._id

---

## company_documents

* companyId
* documentType
* fileUrl
* verificationStatus

Relation:

company_documents.companyId → companies._id

---

## internship_categories

* name
* slug

---

## internships

* companyId
* categoryId
* title
* slug
* description
* requirements
* benefits
* quota
* duration
* location
* workType
* deadline
* status

Relation:

internships.companyId → companies._id

internships.categoryId → internship_categories._id

---

## applications

* internshipId
* participantId
* companyId
* status
* notes

Relation:

applications.internshipId → internships._id

applications.participantId → participant_profiles._id

applications.companyId → companies._id

---

## notifications

* userId
* title
* content
* isRead

---

## refresh_tokens

* userId
* token
* expiresAt

Relation:

refresh_tokens.userId → users._id

---

## banners

* title
* image
* url
* active

---

## announcements

* title
* content
* active

---

## audit_logs

* actorId
* action
* module
* payload
* ipAddress
* createdAt

---

# Security

Authentication:

* Access Token
* Refresh Token
* Token Rotation

Authorization:

* RBAC

Roles:

* Super Admin
* Company
* Participant
* Guest

---

# Upload Security

Allowed:

* PDF
* DOCX
* JPG
* PNG

Maximum Size:

10 MB

Required:

* MIME Validation
* Antivirus Scan
* Filename Sanitization

---

# Database Indexes

users.email

companies.slug

internships.slug

applications.participantId

applications.companyId

applications.internshipId

refresh_tokens.token

---

# API Standard

Success

{
success: true,
data: {}
}

Error

{
success: false,
message: ""
}

---

# Logging

Semua aktivitas admin wajib masuk audit_logs.

Gunakan soft delete.

Tidak diperbolehkan hard delete.
