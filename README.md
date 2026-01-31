# 🚀 Enterprise Analytics & Order Management System

A full-stack microservices-based analytics dashboard built using Node.js, React, and MongoDB that simulates a real-world enterprise backend system.

This project demonstrates:

✅ API Gateway Architecture  
✅ JWT Authentication  
✅ Role-based Authorization  
✅ Order Management  
✅ Business Analytics  
✅ CSV Reports  
✅ Audit Logs  
✅ Caching  
✅ Secure Microservices Communication  

---

# 📌 Features

## 👤 Authentication
- Signup / Login
- JWT based authentication
- Password hashing (bcrypt)
- Role-based access (Customer / Analyst)

---

## 🛒 Customer Dashboard
- Place orders
- View personal orders
- Download personal CSV report
- Track purchase history

---

## 📊 Analyst Dashboard
- View system-wide analytics
- Total revenue insights
- Daily revenue trend chart
- Category-wise sales chart
- Email filter
- Date range filter
- Download full CSV report
- View audit logs

---

## ⚙️ Backend Capabilities
- API Gateway routing
- JWT verification middleware
- Rate limiting
- In-memory caching
- MongoDB aggregations
- Secure CSV streaming
- Audit logging
- Role-based filtering

---

# 🏗️ Architecture

Frontend → API Gateway → (Auth Service + Order Service) → MongoDB

---

# 🔄 Request Flow

Login:
Frontend → Gateway → Auth Service → JWT

Orders:
Frontend → Gateway → Order Service → MongoDB

Analytics:
Frontend → Gateway → Aggregations → Cache → Response

CSV Export:
Frontend → Gateway (stream) → Order Service → CSV → Download

---

# 🧠 Tech Stack

Backend:
- Node.js
- Express.js
- MongoDB
- JWT
- Axios
- bcrypt

Frontend:
- React
- Material UI
- MUI Charts
- Axios

---

# ⚡ Performance Optimizations

- Combined analytics API
- MongoDB aggregation pipelines
- In-memory caching
- Streamed file downloads
- Reduced API calls

---

# 📁 Folder Structure

project/
├── api-gateway/
├── services/
│   ├── auth-service/
│   └── order-service/
├── dashboard/
└── README.md

---

# 🛠️ Setup Instructions

Backend:
cd api-gateway && npm install  
cd services/auth-service && npm install  
cd services/order-service && npm install  

Run each service:
node index.js

Frontend:
cd dashboard && npm install && npm run dev

---
