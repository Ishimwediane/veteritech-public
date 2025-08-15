# Job Assignment and Private Job Features

## Overview
This update adds new functionality to the job system that allows farmers to:
1. Assign veterinarians to jobs
2. Create private jobs that are only visible to the assigned veterinarian
3. Manage job statuses more effectively

## New Database Schema

### Job Model Updates
- **assignedTo**: `INTEGER` - References the veterinarian assigned to the job
- **isPrivate**: `BOOLEAN` - Indicates if the job is private (only visible to assigned vet)
- **status**: Updated enum to include `'pending' | 'assigned' | 'completed' | 'private'`

### New Relationships
- Job belongs to User (postedBy) - the farmer who created the job
- Job belongs to User (assignedTo) - the veterinarian assigned to the job

## New API Endpoints

### 1. Assign Veterinarian to Job
```
POST /jobs/:id/assign-vet
Authorization: Bearer <token>
Content-Type: application/json

{
  "vetId": 123
}
```

**Response:**
```json
{
  "success": true,
  "job": {
    "id": 1,
    "title": "Cattle Health Check",
    "description": "Need vet for cattle health check",
    "location": "Farm Location",
    "contact": "Contact Info",
    "animal": "Cattle",
    "postedBy": { "id": 1, "name": "Farmer Name", "email": "farmer@example.com" },
    "assignedTo": { "id": 123, "name": "Dr. Smith", "email": "dr.smith@example.com", "specialization": "Large Animal Medicine" },
    "status": "assigned",
    "isPrivate": true,
    "createdAt": "2024-01-01T00:00:00.000Z"
  }
}
```

### 2. Get Available Veterinarians
```
GET /available-vets
Authorization: Bearer <token>
```

**Response:**
```json
{
  "success": true,
  "vets": [
    {
      "id": 123,
      "name": "Dr. Smith",
      "email": "dr.smith@example.com",
      "specialization": "Large Animal Medicine",
      "availability": "Mon-Fri 9AM-5PM",
      "address": "Vet Clinic Address"
    }
  ]
}
```

### 3. Get My Assigned Jobs (for veterinarians)
```
GET /myassignedjobs
Authorization: Bearer <token>
```

**Response:**
```json
{
  "success": true,
  "jobs": [
    {
      "id": 1,
      "title": "Cattle Health Check",
      "description": "Need vet for cattle health check",
      "location": "Farm Location",
      "contact": "Contact Info",
      "animal": "Cattle",
      "postedBy": { "id": 1, "name": "Farmer Name", "email": "farmer@example.com" },
      "status": "assigned",
      "createdAt": "2024-01-01T00:00:00.000Z"
    }
  ]
}
```

### 4. Get Public Assigned Jobs
```
GET /assignedjobs
```

**Response:**
```json
{
  "success": true,
  "jobs": [
    {
      "id": 1,
      "title": "Cattle Health Check",
      "description": "Need vet for cattle health check",
      "location": "Farm Location",
      "contact": "Contact Info",
      "animal": "Cattle",
      "postedBy": { "id": 1, "name": "Farmer Name", "email": "farmer@example.com" },
      "assignedTo": { "id": 123, "name": "Dr. Smith", "email": "dr.smith@example.com", "specialization": "Large Animal Medicine" },
      "status": "assigned",
      "createdAt": "2024-01-01T00:00:00.000Z"
    }
  ]
}
```

## Updated Endpoints

### Create Job (Updated)
```
POST /jobs
Authorization: Bearer <token>
Content-Type: application/json

{
  "title": "Job Title",
  "description": "Job Description",
  "location": "Location",
  "contact": "Contact Info",
  "animal": "Animal Type",
  "isPrivate": true  // New field - makes job private
}
```

### Update Job Status (Updated)
```
PATCH /jobs/:id/status
Authorization: Bearer <token>
Content-Type: application/json

{
  "status": "assigned"  // Now accepts: "pending", "assigned", "completed", "private"
}
```

## Job Status Flow

1. **Private**: Job created as private, only visible to the farmer who created it
2. **Pending**: Job is public and available for assignment
3. **Assigned**: Job has been assigned to a veterinarian
4. **Completed**: Job has been completed

## Business Logic

### Private Jobs
- When a job is created with `isPrivate: true`, it gets status `'private'`
- Private jobs are only visible to the farmer who created them
- When a vet is assigned to a private job, it remains private but becomes visible to the assigned vet
- Private jobs are NOT visible to other vets or users

### Job Visibility Rules

#### Public Jobs (isPrivate: false)
- **Pending Jobs**: Visible to all users
- **Assigned Jobs**: Visible to all users (shows assigned vet)
- **Completed Jobs**: Visible to all users

#### Private Jobs (isPrivate: true)
- **Private Status**: Only visible to the farmer who created them
- **Assigned Status**: Only visible to the assigned veterinarian
- **Completed Status**: Only visible to the assigned veterinarian

#### Special Views
- **My Jobs**: Farmers can see all their jobs (public and private)
- **My Assigned Jobs**: Vets can see jobs assigned to them (both public and private)
- **Saved Jobs**: Users can only save public pending jobs

### Permissions
- Only farmers and admins can assign vets to jobs
- Only farmers and admins can view available vets
- Only veterinarians can view their assigned jobs
- Farmers can only assign vets to their own jobs
- Private jobs remain private even after assignment

## Database Migration

To apply the database changes, run:

```bash
# Option 1: Automatic migration (recommended)
npm start  # The server will automatically sync the database

# Option 2: Manual migration
npx ts-node src/utils/migrateJobTable.ts
```

## Error Handling

The API includes comprehensive error handling for:
- Invalid veterinarian IDs
- Unauthorized access attempts
- Non-existent jobs
- Invalid job statuses
- Permission violations

## Example Usage Scenarios

### Scenario 1: Farmer Creates Private Job
1. Farmer creates job with `isPrivate: true`
2. Job is only visible to the farmer (status: private)
3. Farmer assigns vet to the job
4. Job becomes visible to the assigned vet only (status: assigned, isPrivate: true)
5. Other vets and users cannot see this job

### Scenario 2: Farmer Creates Public Job
1. Farmer creates job with `isPrivate: false` (default)
2. Job is visible to all users (status: pending)
3. Any farmer can assign a vet to the job
4. Job remains visible to all users (status: assigned, isPrivate: false)

### Scenario 3: Veterinarian Views Assigned Jobs
1. Vet logs in and calls `/myassignedjobs`
2. Returns all jobs assigned to that vet (both public and private)
3. Vet can see job details and farmer contact information

### Scenario 4: Public Job Listing
1. Users call `/jobs` to see all pending public jobs
2. Users call `/assignedjobs` to see all assigned public jobs
3. Users call `/completedjobs` to see all completed public jobs
4. Private jobs are never shown in these public listings
