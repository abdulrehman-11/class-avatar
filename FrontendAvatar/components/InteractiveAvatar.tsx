/* eslint-disable no-console */
import type { StartAvatarResponse } from "@heygen/streaming-avatar";

import StreamingAvatar, {
  AvatarQuality,
  StreamingEvents,
  TaskMode,
  TaskType,
  VoiceEmotion,
} from "@heygen/streaming-avatar";
import {
  Button,
  Card,
  CardBody,
  CardFooter,
  Divider,
  Input,
  Select,
  SelectItem,
  Spinner,
  Chip,
  Tabs,
  Tab,
} from "@nextui-org/react";
import { useEffect, useRef, useState } from "react";
import { useMemoizedFn, usePrevious } from "ahooks";

import InteractiveAvatarTextInput from "./InteractiveAvatarTextInput";

import { AVATARS, STT_LANGUAGE_LIST } from "@/app/lib/constants";

export default function InteractiveAvatar() {
  const [IsSessionActive, setIsSessionActive] = useState(false);
  const [Message, setMessage] = useState("No person detected");
  const [isLoadingSession, setIsLoadingSession] = useState(false);
  const [isLoadingRepeat, setIsLoadingRepeat] = useState(false);
  const [stream, setStream] = useState<MediaStream>();
  const [debug, setDebug] = useState<string>();
  // const [knowledgeId, setKnowledgeId] = useState<string>("");
  // const [avatarId, setAvatarId] = useState<string>("");
  const [language, setLanguage] = useState<string>('en');

  const [data, setData] = useState<StartAvatarResponse>();
  const [text, setText] = useState<string>("");
  const mediaStream = useRef<HTMLVideoElement>(null);
  const avatar = useRef<StreamingAvatar | null>(null);
  const [chatMode, setChatMode] = useState("voice_mode");
  const [isUserTalking, setIsUserTalking] = useState(false);

  const knowledgeId = process.env.NEXT_PUBLIC_KNOWLEDGE_BASE_ID;
  const avatarId = process.env.NEXT_PUBLIC_AVATAR_ID;

  console.log("knowledgeId ", knowledgeId);

  async function fetchAccessToken() {
    try {
      const response = await fetch("/api/get-access-token", {
        method: "POST",
      });
      const token = await response.text();

      console.log("Access Token:", token); // Log the token to verify

      return token;
    } catch (error) {
      console.log("Error fetching access token:", error);
    }

    return "";
  }

  async function startSession() {
    
    console.log("startSession");
    setMessage("startSession");
    setIsLoadingSession(true);
    const newToken = await fetchAccessToken();

    avatar.current = new StreamingAvatar({
      token: newToken,
    });
    avatar.current.on(StreamingEvents.AVATAR_START_TALKING, (e) => {
      console.log("Avatar started talking", e);
    });
    avatar.current.on(StreamingEvents.AVATAR_STOP_TALKING, (e) => {
      console.log("Avatar stopped talking", e);
    });
    avatar.current.on(StreamingEvents.STREAM_DISCONNECTED, () => {
      console.log("Stream disconnected");
      endSession();
    });
    avatar.current?.on(StreamingEvents.STREAM_READY, (event) => {
      console.log(">>>>> Stream ready:", event.detail);
      setStream(event.detail);
    });
    avatar.current?.on(StreamingEvents.USER_START, (event) => {
      console.log(">>>>> User started talking:", event);
      setIsUserTalking(true);
    });
    avatar.current?.on(StreamingEvents.USER_STOP, (event) => {
      console.log(">>>>> User stopped talking:", event);
      setIsUserTalking(false);
    });
    try {
      const res = await avatar.current.createStartAvatar({
        quality: AvatarQuality.High,     
        avatarName: avatarId!,
        knowledgeId: knowledgeId, // Or use a custom `knowledgeBase`.
        voice: {
          rate: 1.5, // 0.5 ~ 1.5
          emotion: VoiceEmotion.EXCITED,
        },
        language: language,
        disableIdleTimeout: true,
      });

      setData(res);
      // default to voice mode
      await avatar.current?.startVoiceChat({
        useSilencePrompt: false
      });
      setChatMode("voice_mode");
    } catch (error) {
      console.log("Error starting avatar session:", error);
    } finally {
      setIsLoadingSession(false);
    }
  }
  async function handleSpeak() {
    setIsLoadingRepeat(true);
    if (!avatar.current) {
      setDebug("Avatar API not initialized");

      return;
    }
    // speak({ text: text, task_type: TaskType.REPEAT })
    await avatar.current.speak({ text: text, taskType: TaskType.REPEAT, taskMode: TaskMode.SYNC }).catch((e) => {
      setDebug(e.message);
    });
    setIsLoadingRepeat(false);
  }
  async function handleInterrupt() {
    if (!avatar.current) {
      setDebug("Avatar API not initialized");

      return;
    }
    await avatar.current
      .interrupt()
      .catch((e) => {
        setDebug(e.message);
      });
  }
  async function endSession() {
    // setMessage("No person Detected....");
    try {
      await avatar.current?.stopAvatar();
      console.log("successfully endSession");
      setMessage("Successfully Session Ended");
      setStream(undefined);
    }
    catch(error) {
      console.log("Error while Endsession ", error)
    }
  }

  const handleChangeChatMode = useMemoizedFn(async (v) => {
    if (v === chatMode) {
      return;
    }
    if (v === "text_mode") {
      avatar.current?.closeVoiceChat();
    } else {
      await avatar.current?.startVoiceChat();
    }
    setChatMode(v);
  });

  const previousText = usePrevious(text);

  useEffect(() => {
    console.log("0 websocker ");
    const socket = new WebSocket("ws://localhost:3001");

    // Listen for messages
    socket.onmessage = (event) => {
      const data = JSON.parse(event.data);

      console.log(
        "Received from server:",
        IsSessionActive,
        " ",
        data["status"],
      );

      if (IsSessionActive === false && data["status"] === 200) {
        setMessage("Person Detected");
        startSession();
        setIsSessionActive(true);
      } else if (data["status"] === 400) {
        endSession();
        setIsSessionActive(false);
      }
    };

    // Handle connection open
    socket.onopen = () => {
      console.log("WebSocket connection established");
    };

    // Handle errors
    socket.onerror = (error) => {
      console.log("WebSocket error:", error);
    };

    // Handle connection close
    socket.onclose = () => {
      console.log("WebSocket connection closed");
    };
  }, []);

  useEffect(() => {
    console.log("IsSessionActive updated:", IsSessionActive);
  }, [IsSessionActive]);

  useEffect(() => {
    console.log("1...");
    if (!previousText && text) {
      avatar.current?.startListening();
    } else if (previousText && !text) {
      avatar?.current?.stopListening();
    }
  }, [text, previousText]);

  // useEffect(() => {
  //   console.log("2...");

  //   return () => {
  //     endSession();
  //   };
  // }, []);

  useEffect(() => {
    console.log("3...");
    if (stream && mediaStream.current) {
      mediaStream.current.srcObject = stream;
      mediaStream.current.onloadedmetadata = () => {
        mediaStream.current!.play();
        setDebug("Playing");
      };
    }
  }, [mediaStream, stream]);

  return (
    <div className="w-full">
        <div className="p-0 h-full w-full">
        <div>{Message}</div>
        <div>Click 2,3 times on screen before interacting with avatar. Browser wants user to interact first...</div>
          {stream ? (
            <div className="h-full w-full overflow-hidden">
              <video
                ref={mediaStream}
                autoPlay
                playsInline
                className="w-screen h-screen object-contain"
              >
                <track kind="captions" />
              </video>
              {/* <div className="flex flex-col gap-2 absolute bottom-3 right-3">
                <Button
                  className="bg-gradient-to-tr from-indigo-500 to-indigo-300 text-white rounded-lg"
                  size="md"
                  variant="shadow"
                  onClick={handleInterrupt}
                >
                  Interrupt task
                </Button>
                <Button
                  className="bg-gradient-to-tr from-indigo-500 to-indigo-300  text-white rounded-lg"
                  size="md"
                  variant="shadow"
                  onClick={endSession}
                >
                  End session
                </Button>
              </div> */}
            </div>
          ) : !isLoadingSession ? (
            <div className="w-screen h-screen">
            <img 
              src="/avatar.png" 
              className="w-screen h-screen" 
              alt="class avatar static" 
            />
          </div>

            
            // <div className="h-full justify-center items-center flex flex-col gap-8 w-[500px] self-center">
            //   <div className="flex flex-col gap-2 w-full">
            //     <p className="text-sm font-medium leading-none">
            //       Custom Knowledge ID (optional)
            //     </p>
            //     <Input
            //       placeholder="Enter a custom knowledge ID"
            //       value={knowledgeId}
            //       onChange={(e) => console.log(e.target.value)}
            //       // onChange={(e) => setKnowledgeId(e.target.value)}
            //     />
            //     <p className="text-sm font-medium leading-none">
            //       Custom Avatar ID (optional)
            //     </p>
            //     <Input
            //       placeholder="Enter a custom avatar ID"
            //       value={avatarId}
            //       onChange={(e) => setAvatarId(e.target.value)}
            //     />
            //     <Select
            //       placeholder="Or select one from these example avatars"
            //       size="md"
            //       onChange={(e) => {
            //         setAvatarId(e.target.value);
            //       }}
            //     >
            //       {AVATARS.map((avatar) => (
            //         <SelectItem
            //           key={avatar.avatar_id}
            //           textValue={avatar.avatar_id}
            //         >
            //           {avatar.name}
            //         </SelectItem>
            //       ))}
            //     </Select>
            //     <Select
            //       label="Select language"
            //       placeholder="Select language"
            //       className="max-w-xs"
            //       selectedKeys={[language]}
            //       onChange={(e) => {
            //         setLanguage(e.target.value);
            //       }}
            //     >
            //       {STT_LANGUAGE_LIST.map((lang) => (
            //         <SelectItem key={lang.key}>
            //           {lang.label}
            //         </SelectItem>
            //       ))}
            //     </Select>
            //   </div>
            //   <Button
            //     className="bg-gradient-to-tr from-indigo-500 to-indigo-300 w-full text-white"
            //     size="md"
            //     variant="shadow"
            //     onClick={startSession}
            //   >
            //     Start session
            //   </Button>
            // </div>
          ) : (
            <div className="w-screen h-screen flex justify-center">
              <Spinner color="default" size="lg" />
            </div>
          )}
        </div> 


        <Divider />
        {/* <CardFooter className="flex flex-col gap-3 relative">
          <Tabs
            aria-label="Options"
            selectedKey={chatMode}
            onSelectionChange={(v) => {
              handleChangeChatMode(v);
            }}
          >
            <Tab key="text_mode" title="Text mode" />
            <Tab key="voice_mode" title="Voice mode" />
          </Tabs>
          {chatMode === "text_mode" ? (
            <div className="w-full flex relative">
              <InteractiveAvatarTextInput
                disabled={!stream}
                input={text}
                label="Chat"
                loading={isLoadingRepeat}
                placeholder="Type something for the avatar to respond"
                setInput={setText}
                onSubmit={handleSpeak}
              />
              {text && (
                <Chip className="absolute right-16 top-3">Listening</Chip>
              )}
            </div>
          ) : (
            <div className="w-full text-center">
              <Button
                isDisabled={!isUserTalking}
                className="bg-gradient-to-tr from-indigo-500 to-indigo-300 text-white"
                size="md"
                variant="shadow"
              >
                {isUserTalking ? "Listening" : "Voice chat"}
              </Button>
            </div>
          )}
        </CardFooter> */}
      {/* <p className="font-mono text-right">
         <span className="font-bold">Console:</span> 
        <br />
        {debug}
      </p> */}
    </div>
  );
}
