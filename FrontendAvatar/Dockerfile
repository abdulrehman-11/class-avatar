FROM node:20

# Create a directory for your application
WORKDIR /app/Frontend

COPY package*.json ./

# Install dependencies
RUN npm install

# Copy the rest of your application code
COPY . /app/Frontend

# Expose the port your development server will use (adjust as needed)
EXPOSE 3000

# Command to run your development server
CMD ["npm", "run", "dev"]