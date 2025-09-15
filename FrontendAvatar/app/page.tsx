"use client";

import InteractiveAvatar from "@/components/InteractiveAvatar";
import CameraModule from "@/components/CameraModule";
export default function App() {
  return (
    <div className="m-0 p-0 w-screen h-screen overflow-hidden">
      <div className="w-full">
        <div className="w-full">
          <InteractiveAvatar />
        </div>
      </div>
    </div>
  );
}
