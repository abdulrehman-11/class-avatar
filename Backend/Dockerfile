# Use the official Python image from Docker Hub
FROM python:3.11-slim

##missing dependencies for cv2
RUN apt-get update && apt-get install -y \
    libgl1-mesa-glx \
    libglib2.0-0 \
    libsm6 \
    libxrender1 \
    libxext6  \
    curl

# Set a working directory inside the container
WORKDIR /app/Backend

# Copy the requirements file first to leverage Docker layer caching
COPY requirements.txt ./


# Install dependencies
RUN pip install --no-cache-dir -r requirements.txt

# Clean up any additional temporary files
RUN apt-get clean && rm -rf /var/lib/apt/lists/* /tmp/* /root/.cache

# Copy the rest of the application code
COPY . /app/Backend

# Expose the port your application runs on (example: Flask default port 5000)
EXPOSE 3001

CMD ["python", "index.py"]
