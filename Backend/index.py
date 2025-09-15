from dotenv import load_dotenv 
import websockets
import requests
import asyncio
import json
import cv2
import os

from model import testing_model


load_dotenv()

# Store WebSocket clients to send messages on event
clients = []
IsUserDetected = False
# This event handler function will be called when a client connects
async def handler(websocket):
    print(f"Client connected ", websocket.remote_address)
    clients.insert(0, websocket)  # Add the client to the set of clients
    try:
        await websocket.wait_closed()  # Keep the connection alive
    except websockets.ConnectionClosed:
        print("Client disconnected")
    finally:
        clients.remove(websocket)  # Remove client when disconnected

# Event that sends data to all connected clients
async def trigger_event(message):
    print("Event triggered!")
    
    try:
         # Check if the list is not empty and the index exists
        if clients:
            await clients[0].send(json.dumps(message))
        else:
            print("No clients connected")
    except websockets.ConnectionClosed:
        print("No websocket connection with client side")
    except IndexError:
        print("Index out of range: No clients available at the specified index")


# WebSocket server setup
async def websocket_server():
    print("Starting websocker server and connection...")
    server = await websockets.serve(handler, "0.0.0.0", 3001)
    print("WebSocket server started on ws://0.0.0.0:3001")
    await server.wait_closed()

# Video feed processing
async def video_feed():
    print("Video feed started")
    global IsUserDetected
    global clients
    # url = os.getenv("CAMERA_URL")
    url = int(os.getenv("CAMERA_URL"))
    
    while True:  # Outer loop to keep trying to connect
        cap = cv2.VideoCapture(url)
        
        if not cap.isOpened():
            print("Error: Could not open video stream. Retrying in 5 seconds...")
            await asyncio.sleep(5)
            continue

        while True:  # Inner loop for frame processing
            
            for _ in range(60):  # Assuming 30 fps camera
                cap.read()  # Read and discard frames
                
            success, frame = cap.read()

            if not success:
                print("Error: Could not read frame. Retrying in 5 seconds...")
                cap.release() 
                break  # Break inner loop to reinitialize camera

            try:
                response = testing_model(frame)
                
                if response['status'] == 200 and IsUserDetected == False:
                    IsUserDetected = True
                    print("True->:", response['message'])
                    await trigger_event(response)
                
                # elif response['status'] == 400 and IsUserDetected == True:
                elif response['status'] == 400:
                    IsUserDetected = False
                    print("False->:", response['message'])
                    await trigger_event(response)
            except requests.exceptions.RequestException as e:
                print(f"An error occurred: {e}")
            
            await asyncio.sleep(0.01)   # Yield control back to event loop periodically
             
        cap.release()

# Main entry point
async def main():
    # Run both the WebSocket server and the video feed concurrently
    websocket_task = asyncio.create_task(websocket_server())
    video_feed_task = asyncio.create_task(video_feed())
    await asyncio.gather(websocket_task, video_feed_task)


print("run main")
asyncio.run(main())
