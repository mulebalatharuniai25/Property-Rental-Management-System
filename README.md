# Property Rental Management System

A full-stack web application for managing rental properties, tenants, and lease listings.

## Tech Stack
* **Frontend:** Angular (TypeScript, HTML, CSS)
* **Backend:** Java Spring Boot (REST APIs)
* **Database:** MySQL

## Project Structure
* `frontend/` – Angular user interface and client-side modules
* `backend/` – Spring Boot server, entities, repositories, and REST controllers

## How to Run Locally
1. **Database:** Create a MySQL database and update the database credentials in `backend/src/main/resources/application.properties`.
2. **Backend:** Open the `backend` folder and run the Spring Boot application (`mvn spring-boot:run`).
3. **Frontend:** Open the `frontend` folder, run `npm install`, and start the server with `ng serve` (runs on `http://localhost:4200`).
