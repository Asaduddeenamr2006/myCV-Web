# Data models

The authoritative field lists are in `js/data/schema.js`. All records have a string ID. Collection IDs must be unique within their collection.

| Model | Required fields beyond ID |
| --- | --- |
| personalInfo | name, title, bio, email, location, photo |
| project | title, description, image, technologies |
| skill | name, category, level |
| experience | company, role, startDate, endDate, description |
| education | institution, degree, fieldOfStudy, startDate, endDate |
| course | title, provider, platform, year |
| note | title, content, excerpt, date |

Technologies and tags are string arrays. Skill level is a finite number from 0 to 100. Year, order and yearsOfExperience are numeric. Published, featured and current are booleans where supported. URL fields accept HTTP(S) or relative paths. Email addresses are validated separately. Optional fields may be absent or null.

Creates and updates validate the resulting record. Updates preserve the existing ID. Collection writes add timestamps. The public list methods exclude records with published set to false by default. ID lookups and the mock data remain accessible in the browser.

Validation is a client-side usability measure. A backend must independently validate records and enforce access controls.
