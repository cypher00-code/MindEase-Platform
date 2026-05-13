# MindEase AI

A full-stack conversational mental wellness support platform built with the MERN stack (MongoDB, Express, React, Node.js) and Gemini AI.

## Project Structure

This project is divided into two main parts:
- `/client`: The React.js frontend powered by Vite, styled with Tailwind CSS.
- `/server`: The Node.js backend using Express and MongoDB.

## Prerequisites

To run this project, you will need to install **Node.js** on your computer.
Download and install it from here: [https://nodejs.org/](https://nodejs.org/)

You also need a **MongoDB Database URL** and a **Gemini API Key**.

## Setup Instructions

### 1. Setup Backend
1. Open a terminal and navigate to the `/server` folder.
2. Run `npm install` to install backend dependencies.
3. Open the `.env` file and replace `your_gemini_api_key_here` with your actual Gemini API key. Ensure MongoDB is running locally or provide an Atlas URL.
4. Run `npm start` (or `npm run dev` for nodemon) to start the server. It will run on port 5000.

### 2. Setup Frontend
1. Open a new terminal and navigate to the `/client` folder.
2. Run `npm install` to install frontend dependencies.
3. Run `npm run dev` to start the Vite development server.
4. Open the provided localhost link in your browser to view the application.

## Features Included
- JWT Authentication (Login/Register)
- AI Chatbot with context memory and emotion detection
- Mood Analytics with Recharts
- Habit Tracking
- Breathing Exercises and Wellness Resources

## Note on Mocking
If no Gemini API key is provided, the backend will automatically return mock supportive messages so the application can still be tested without it.
