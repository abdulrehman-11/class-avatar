from ultralytics import YOLO
import supervision as sv

model = YOLO('yolov10n.pt') 

# Set TensorFlow to use only the GPU
# gpus = tf.config.experimental.list_physical_devices('GPU')
# if gpus:
#     try:
#         tf.config.experimental.set_visible_devices(gpus[0], 'GPU')
#         print("GPU integrated on tensorflow")
#     except RuntimeError as e:
#         print("Unable to detect gpu")
        
# # import tensorflow as tf
# print("Num GPUs Available: ", len(tf.config.experimental.list_physical_devices('GPU')))
# print("Built with CUDA support:", tf.test.is_built_with_cuda())
# print("GPU devices available:", tf.config.list_physical_devices('GPU'))

# print(tf.sysconfig.get_build_info())

# print("CUDA available:", torch.cuda.is_available())
# print("CUDA version:", torch.version.cuda)
# print("Number of GPUs available:", torch.cuda.device_count())

# run GPUS on both tensorflow and pytorch, then see if parallel can easily be happen

# model = model.to('cuda')
# embedder = FaceNet()

# def getYoloFace_multiple_face(img):
#     results = model(img)

#     detections = sv.Detections.from_ultralytics(results[0])

#     all_face_xyxy = detections.xyxy

#     crop_faces = []
#     for index, one_face_xyxy in enumerate(all_face_xyxy):
#         x1, y1, x2, y2 = map(int, one_face_xyxy)

#         face = img[y1:y2, x1:x2]
#         face_img_resized = cv2.resize(face, (500, 500))
#         crop_faces.append(face_img_resized)

#     return crop_faces

# def encodeFace(faces):    
#     embeddings = []
#     for face in faces:
#         # FaceNet expects images of size (160, 160)
#         face_img_resized = cv2.resize(face, (160, 160))
        
#         # Expand dimensions since FaceNet expects a batch of images
#         face_img_resized = np.expand_dims(face_img_resized, axis=0)
        
#         # Encode the face using FaceNet
#         embeddings.append(embedder.embeddings(face_img_resized)[0])
        
#     print("Face encoded.")
#     return embeddings

# def getSimilarity(video_frame):
#     similarity_results = []
#     directory_path = 'content/tagged'
    
#     crop_faces_from_frame_arr = getYoloFace_multiple_face(video_frame)  # arr could be multiple
#     face1_embeddings = encodeFace(crop_faces_from_frame_arr) # arr could be multiple
    
#     for filename in os.listdir(directory_path):
#         file_path = os.path.join(directory_path, filename)
#         tag_image = cv2.imread(file_path)  #have to be single pic

#         tag_face2_img = getYoloFace_multiple_face(tag_image)  # arr but one face only
#         tag_face2_embeddings = encodeFace(tag_face2_img) # arr but one face only tagged


#         if(len(tag_face2_img) == 0):
#             print("Cant detected face in face2_img")
#             return []
    
#         elif(len(crop_faces_from_frame_arr) == 0):
#             print("Cant detected face in faccrop_faces_from_frame_arre1_img")
#             return []

#         min_similarity = 5.0
#         for index, face_from_video_frame in enumerate(face1_embeddings):
#             similarity = np.linalg.norm(face_from_video_frame - tag_face2_embeddings)
#             min_similarity = min(min_similarity, similarity)

#             similarity_results.append((similarity, filename))
#             # print(f"''{filename}'', Similarity score with {index+1} face from video frame: {similarity}")
    
#     if min_similarity < 0.7:
#         # asyncio.create_task(send_mail_to_admin(filename, similarity))
#         print("maillll ", filename, min_similarity)
#     return similarity_results

# @app.post("/get_frame_to_working_return_Frame")
# async def get_frame_to_working_return_Frame(file: UploadFile = File(...)):

#     image_bytes = await file.read()
#     image_np = np.frombuffer(image_bytes, np.uint8)
#     frame = cv2.imdecode(image_np, cv2.IMREAD_COLOR)
    
#     results = model(frame)
#     similarity_results = getSimilarity(frame)
#     detections = sv.Detections.from_ultralytics(results[0])

#     for i in range(len(detections)):
#         if i < len(similarity_results):
#             similarity, filename = similarity_results[i]
#             detections.data['class_name'][i]  = f"{similarity:.2f} - {filename}"

#     box_annotator = sv.BoundingBoxAnnotator(thickness=2)
#     label_annotator = sv.LabelAnnotator(text_thickness=2, text_scale=1)

#     frame = box_annotator.annotate(scene=frame, detections=detections)
#     frame = label_annotator.annotate(scene=frame, detections=detections)
            
#     _, buffer = cv2.imencode('.jpg', frame)
#     frame = buffer.tobytes()

#     return StreamingResponse(io.BytesIO(frame), media_type="image/jpeg")


# @app.get("/test")
# def test():
#     print("request arrived")   

# get_frame_to_working_return_Frame("content/raw/umer.jpg")

def testing_model(image):
    results = model(image)[0]
    detections = sv.Detections.from_ultralytics(results)
    if 'person' in detections.data['class_name']:
        return {'message': 'person detected', 'status': 200}
    else:
        return {'message': 'No person detected', 'status': 400}

    
    # print("detections ", detections.data['class_name'])
    # bounding_box_annotator = sv.BoundingBoxAnnotator()
    # label_annotator = sv.LabelAnnotator()

    # annotated_image = bounding_box_annotator.annotate(
    #     scene=image, detections=detections)
    # annotated_image = label_annotator.annotate(
    #     scene=annotated_image, detections=detections)

    # output_path = "output.jpg"
    # cv2.imwrite(output_path, annotated_image)
  
  
# testing_model("./image.jpeg")   