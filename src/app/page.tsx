import Image from "next/image";
import Landing from "./features/landing/page/Landing";

export default function Home() {
  return (
      <>
        <div className="w-full h-full">
            <Landing />
        </div>
      </>
  );
}
