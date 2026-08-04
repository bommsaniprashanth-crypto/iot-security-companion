# 🛡️ IoT Security Companion

An AI-powered cybersecurity platform designed to monitor, analyze, and secure IoT environments using intelligent threat detection, real-time monitoring, and interactive security assistance.

---

## 📌 Overview

IoT Security Companion helps users identify vulnerabilities, monitor connected devices, detect suspicious activities, and receive AI-driven security recommendations. The platform combines modern web technologies with AI to provide an intuitive cybersecurity dashboard.

---

## ✨ Features

* 🔐 Secure User Authentication
* 📊 Real-Time IoT Device Monitoring
* 🤖 AI Security Assistant
* 🚨 Threat Detection & Alerts
* 📈 Interactive Security Dashboard
* 📄 Vulnerability Reports
* 📝 Activity Logs
* 🌐 Responsive Web Interface
* ☁️ Cloud Database Integration
* 🔍 Security Analytics

---

## 🏗️ Project Architecture

```
                    +----------------------+
                    |     User Browser     |
                    +----------+-----------+
                               |
                               |
                    React + Vite Frontend
                               |
                 REST API / Authentication
                               |
                    Python Backend Services
                               |
            AI Security Engine & Threat Analysis
                               |
                SQL Database / Supabase Storage
                               |
                    IoT Devices & Sensors
```

---

## 🛠️ Tech Stack

| Technology   | Purpose                                     |
| ------------ | ------------------------------------------- |
| React.js     | Frontend Development                        |
| TypeScript   | Type Safety                                 |
| Vite         | Build Tool                                  |
| Tailwind CSS | Styling                                     |
| Python       | Backend Services                            |
| Supabase     | Authentication & Database                   |
| SQL          | Data Storage                                |
| AI Models    | Threat Detection & Security Recommendations |

---

## 📂 Project Structure

```
iot-security-companion/
│
├── backend/              # Backend APIs
├── src/                  # React source code
├── public/               # Static assets
├── scripts/              # Utility scripts
├── supabase/             # Database configuration
├── scratch/              # Development files
├── pt-inbox/             # Project resources
│
├── bridge.py
├── package.json
├── vite.config.ts
├── tailwind.config.ts
├── vercel.json
└── README.md
```

---

## ⚙️ Installation

### Clone the Repository

```bash
git clone https://github.com/bommsaniprashanth-crypto/iot-security-companion.git

cd iot-security-companion
```

### Install Dependencies

Using npm

```bash
npm install
```

or using Bun

```bash
bun install
```

---

## ▶️ Running the Project

Frontend

```bash
npm run dev
```

Backend

```bash
cd backend

python main.py
```

---

## 🔧 Environment Variables

Create a `.env` file in the root directory.

```env
SUPABASE_URL=your_supabase_url
SUPABASE_ANON_KEY=your_supabase_key

DATABASE_URL=your_database_url

OPENAI_API_KEY=your_api_key

JWT_SECRET=your_secret_key
```

---

## 📊 Modules

### Authentication

* Login
* Registration
* Secure Sessions

### Dashboard

* Connected Devices
* Security Status
* Recent Alerts

### Threat Detection

* Network Monitoring
* Device Risk Analysis
* AI-Based Recommendations

### Reports

* Security Logs
* Vulnerability Reports
* Threat History

---

## 🚀 Deployment

Deploy the frontend using **Vercel**.

```bash
vercel deploy
```

Deploy the backend on your preferred Python hosting platform such as Render, Railway, or Azure App Service.

---

## 📸 Screenshots

Add project screenshots here.

```
docs/
 ├── dashboard.png
 ├── login.png
 ├── alerts.png
 └── reports.png
```

---

## 📈 Future Enhancements

* AI Chat Security Assistant
* Intrusion Detection System (IDS)
* Device Fingerprinting
* Network Topology Visualization
* Real-Time Notifications
* Risk Prediction using Machine Learning
* Automated Incident Response
* Mobile Application

---

## 🤝 Contributing

1. Fork the repository.
2. Create a feature branch.

```bash
git checkout -b feature-name
```

3. Commit your changes.

```bash
git commit -m "Add new feature"
```

4. Push your branch.

```bash
git push origin feature-name
```

5. Open a Pull Request.

---


