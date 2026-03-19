# BinGo ♻️
This is the project repository for 2006-SCSJ-04, **BinGo**.

BinGo is dedicated to promoting **responsible recycling and waste disposal practices** by raising awareness and encouraging sustainability.
We aim to build a **strong sense of community** through engaging events and friendly social competition that make recycling both accessible and rewarding.
Additionally, we make **learning about sustainability** fun and engaging through **educational minigames**.

## Demo Video
Youtube Link: [Here](https://youtu.be/CDGefVWZDHo)

**Table of Contents**
- [BinGo ♻️](#bingo-️)
  - [Demo Video](#demo-video)
- [Documentation](#documentation)
  - [Documentation](#documentation-1)
  - [Diagrams](#diagrams)
- [Design](#design)
  - [Simple Overview](#simple-overview)
  - [Design Patterns](#design-patterns)
  - [Tech Stack](#tech-stack)
    - [Frontend](#frontend)
    - [Backend](#backend)
- [External APIs](#external-apis)
- [Contributors](#contributors)
  - [Project Development Workflow](#project-development-workflow)

# Documentation

## Documentation

1. [Software Requirements Specification](https://github.com/softwarelab3/2006-SCSJ-04/blob/main/Lab%205/Software%20Requirements%20Specification.pdf)
2. [Data Dictionary](https://github.com/softwarelab3/2006-SCSJ-04/blob/main/Lab%205/Supporting%20Documents/Data%20Dictionary.pdf)
3. [Functional and Non-functional Requirements](https://github.com/softwarelab3/2006-SCSJ-04/blob/main/Lab%205/Supporting%20Documents/Functional%20and%20Non-functional%20Requirements.pdf)
4. [Use Case Diagram and Descriptions](https://github.com/softwarelab3/2006-SCSJ-04/blob/main/Lab%205/Supporting%20Documents/Use%20Case%20Diagram%20and%20Descriptions.pdf)
5. [User Interface Mockups](https://github.com/softwarelab3/2006-SCSJ-04/blob/main/Lab%205/Supporting%20Documents/User%20Interface%20Mockups.pdf)
6. [Black and White Box Testing](https://github.com/softwarelab3/2006-SCSJ-04/blob/main/Lab%205/Supporting%20Documents/Black%20and%20White%20Box%20Testing.pdf)
7. [Demo Script](https://github.com/softwarelab3/2006-SCSJ-04/blob/main/Lab%205/Supporting%20Documents/Demo%20Script.pdf)
8. [Presentation Slides](https://github.com/softwarelab3/2006-SCSJ-04/blob/main/Lab%205/Supporting%20Documents/Presentation%20Slides.pdf)

## Diagrams

1. [Use Case Diagram](https://github.com/softwarelab3/2006-SCSJ-04/blob/main/Lab%205/Diagrams/Use%20Case%20Diagram.png)
2. [Class Diagram](https://github.com/softwarelab3/2006-SCSJ-04/blob/main/Lab%205/Diagrams/Class%20Diagram.png)
3. [Key Boundary Classes and Control Classes](https://github.com/softwarelab3/2006-SCSJ-04/blob/main/Lab%205/Diagrams/Key%20Boundary%20Classes%20and%20Control%20Classes.png)
4. [Sequence Diagrams](https://github.com/softwarelab3/2006-SCSJ-04/tree/main/Lab%205/Diagrams/sequence%20diagrams)
5. [System Architecture Diagram](https://github.com/softwarelab3/2006-SCSJ-04/blob/main/Lab%205/Diagrams/System%20Architecture%20Diagram.png)
6. [Dialog Map](https://github.com/softwarelab3/2006-SCSJ-04/blob/main/Lab%205/Diagrams/Dialog%20Map.jpg)

# Design

## Simple Overview
![Simple Overview](</bingo/public/Simple Overview.png>)

## Design Patterns

Refer to Slides 19-23 in [Presentation Slides](https://github.com/softwarelab3/2006-SCSJ-04/blob/main/Lab%205/SWE%20Group%204%20Presentation.pdf)
1. **`Singleton Pattern`** used for Authentication.
2. **`Strategy + Template Methods`** used for generating the BinGo minigame squares.
3. **`Factory Method`** used for generating the BinGo cards.
4. **`Debouncing`** used to retrieve bin data, it prevents overwhelming the database and race conditions.
5. **`Observer (Pub-Sub) Pattern`** used for real-time leaderboard updates.

## Tech Stack

### Frontend
![React](https://img.shields.io/badge/React-20232A?style=for-the-badge&logo=react&logoColor=61DAFB) 
![TypeScript](https://img.shields.io/badge/TypeScript-007ACC?style=for-the-badge&logo=typescript&logoColor=white) 
![Tailwind CSS](https://img.shields.io/badge/Tailwind_CSS-38B2AC?style=for-the-badge&logo=tailwind-css&logoColor=white)

### Backend
![Django](https://img.shields.io/badge/Django-092E20?style=for-the-badge&logo=django&logoColor=green) 
![FastAPI](https://img.shields.io/badge/fastapi-109989?style=for-the-badge&logo=FASTAPI&logoColor=white) 
![Supabase](https://img.shields.io/badge/Supabase-181818?style=for-the-badge&logo=supabase&logoColor=white)

# External APIs

1. **Bin Data API**  
   https://data.gov.sg/collections/1450/view

2. **OpenStreetMap API**  
   https://www.openstreetmap.org/

3. **Leaflet API**  
   https://leafletjs.com/

4. **Supabase Auth**  
   https://supabase.com/docs/guides/auth

5. **Google OAuth 2.0 API**  
   https://developers.google.com/identity/protocols/oauth2

# Contributors

The following contributors have contributed to the whole Software Developement Life-cycle of BinGo in the following ways:

## Project Development Workflow

1. **Ideation and Concept Refinement**  
   - Brainstorming project ideas, defining scope, and refining the concept to align with project goals.

2. **Requirements Gathering**  
   - Documenting **functional** and **non-functional requirements** for the system.

3. **Use Case Development**  
   - Creating detailed **use cases and user stories** to describe system-user interactions.

4. **UI/UX Design and Prototyping**  
   - Designing interfaces and interactive prototypes using tools like **Figma** to visualize the user experience.

5. **System and Software Architecture Design**  
   - Developing **architecture diagrams**, **class diagrams**, **sequence diagrams**, and **dialog maps** to outline system structure and workflow.

6. **Application Development**  
   - Implementing the application according to the design specifications and coding standards.

7. **Testing and Quality Assurance**  
   - Conducting **black-box** and **white-box testing** to ensure functionality, reliability, and correctness.

8. **Documentation**  
   - Preparing comprehensive documentation, including user manuals, developer guides, and system design reports.


| Name                 | GitHub Username                                | Role       |
|----------------------|------------------------------------------------|------------|
| Mahak Chandna        | [mahakchandna](https://github.com/mahakchandna)| Frontend   |
| Lim Hong Yu          | [yuyu-04](https://github.com/yuyu-04)          | Frontend   |
| Cappi Putra Sanjaya  | [Cappi123](https://github.com/Cappi123)        | Frontend   |
| Silviana             | [vianho](https://github.com/vianho)            | Backend    |
| Ho Shi Yu            | [sy-afk](https://github.com/sy-afk)            | Backend    |
| Phua Wei Jie         | [Alpths](https://github.com/Alpths)            | Backend    |