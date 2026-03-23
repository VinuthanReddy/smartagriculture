# 🌾 SmartAgri - Smart Agriculture Management System

## Overview
A full-stack web application to empower farmers with:
- 🦠 **Crop Disease Detection & Alerts**
- 🌤️ **Weather Insights & Agricultural Advisories**
- 🧪 **Soil Health Analysis & Fertilizer Recommendations**
- 💹 **Market Price Transparency**
- 💧 **Smart Irrigation Scheduling**
- 👨‍💼 **Expert Consultation System**

## Tech Stack
| Layer | Technology |
|-------|-----------|
| Backend | Spring Boot 3.2, Spring Security (JWT), Spring Data MongoDB |
| Frontend | React 18, React Router, Recharts, Axios |
| Database | MongoDB |

---

## Prerequisites
- Java 17+
- Node.js 18+
- MongoDB (running on localhost:27017)
- Maven 3.6+

---

## 🚀 Getting Started

### 1. Start MongoDB
```bash
mongod --dbpath /your/data/path
```
Or using Docker:
```bash
docker run -d -p 27017:27017 --name mongo mongo:latest
```

### 2. Run the Backend
```bash
cd backend
mvn clean install
mvn spring-boot:run
```
Backend runs on: **http://localhost:8080**

### 3. Run the Frontend
```bash
cd frontend
npm install
npm start
```
Frontend runs on: **http://localhost:3000**

---

## 📡 API Endpoints

### Auth
| Method | Endpoint | Description |
|--------|----------|-------------|
| POST | /api/auth/register | Register a new farmer |
| POST | /api/auth/login | Farmer login |

### Crop Diseases
| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | /api/diseases | Get all disease reports |
| POST | /api/diseases | Report a new disease |
| GET | /api/diseases/{id} | Get disease by ID |
| GET | /api/diseases/active | Get active diseases |
| GET | /api/diseases/crop/{cropName} | Filter by crop |
| GET | /api/diseases/severity/{severity} | Filter by severity |
| PUT | /api/diseases/{id} | Update disease report |
| DELETE | /api/diseases/{id} | Delete disease report |

### Weather
| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | /api/weather | Get all weather records |
| POST | /api/weather | Add weather data |
| GET | /api/weather/district/{district} | By district |
| GET | /api/weather/district/{district}/latest | Latest by district |
| PUT | /api/weather/{id} | Update weather data |
| DELETE | /api/weather/{id} | Delete |

### Soil Health
| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | /api/soil | All soil reports |
| POST | /api/soil | Add soil report |
| GET | /api/soil/farmer/{farmerId} | By farmer |
| PUT | /api/soil/{id} | Update report |
| DELETE | /api/soil/{id} | Delete |

### Market Prices
| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | /api/market | All prices |
| POST | /api/market | Add price |
| GET | /api/market/crop/{cropName} | By crop |
| GET | /api/market/district/{district} | By district |
| GET | /api/market/search?crop=Rice&district=Pune | Search |
| PUT | /api/market/{id} | Update |
| DELETE | /api/market/{id} | Delete |

### Irrigation
| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | /api/irrigation | All schedules |
| POST | /api/irrigation | Create schedule |
| GET | /api/irrigation/farmer/{id} | By farmer |
| GET | /api/irrigation/farmer/{id}/pending | Pending |
| PUT | /api/irrigation/{id} | Update |
| DELETE | /api/irrigation/{id} | Delete |

### Expert Consultations
| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | /api/consultations | All consultations |
| POST | /api/consultations | Submit query |
| GET | /api/consultations/pending | Pending queries |
| GET | /api/consultations/farmer/{id} | By farmer |
| PUT | /api/consultations/{id}/respond | Expert respond |
| DELETE | /api/consultations/{id} | Delete |

---

## 📁 Project Structure

```
smart-agriculture/
├── backend/
│   ├── src/main/java/com/agriculture/
│   │   ├── SmartAgricultureApplication.java
│   │   ├── model/          (Farmer, CropDisease, WeatherData, SoilHealth, MarketPrice, IrrigationSchedule, ExpertConsultation)
│   │   ├── repository/     (MongoDB repositories)
│   │   ├── service/        (Business logic)
│   │   ├── controller/     (REST endpoints)
│   │   └── config/         (Security, JWT)
│   └── src/main/resources/
│       └── application.properties
└── frontend/
    └── src/
        ├── App.js
        ├── pages/          (Dashboard, Disease, Weather, Soil, Market, Irrigation, Consultation)
        ├── components/     (Navbar, Sidebar)
        └── services/       (API service, AuthContext)
```

---

## 🔐 Authentication
JWT-based authentication. Include token in headers:
```
Authorization: Bearer <token>
```
Public endpoints (no auth required): `/api/auth/**`, `/api/weather/**`, `/api/market/**`
