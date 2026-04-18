# Use Node.js LTS version
FROM node:18-slim

# Create and set the working directory
WORKDIR /app

# Copy package files and install dependencies
COPY package*.json ./
RUN npm install

# Copy the rest of the backend code
COPY . .

# Expose the default backend port
EXPOSE 5000

# Start the application
CMD ["npm", "start"]
