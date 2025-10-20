import { NextPage } from "next";
import Head from "next/head";
import Image from "next/image";
import { useState } from "react";
import { UploadDropzone } from "react-uploader";
import { Uploader } from "uploader";
import { CompareSlider } from "../components/CompareSlider";
import Footer from "../components/Footer";
import Header from "../components/Header";
import LoadingDots from "../components/LoadingDots";
import Toggle from "../components/Toggle";
import appendNewToName from "../utils/appendNewToName";
import downloadPhoto from "../utils/downloadPhoto";
import NSFWPredictor from "../utils/nsfwCheck";
import va from "@vercel/analytics";
import { useSession, signIn } from "next-auth/react";
import useSWR from "swr";
import { Rings } from "react-loader-spinner";

// Configuration for the uploader
const uploader = Uploader({
  apiKey: !!process.env.NEXT_PUBLIC_UPLOAD_API_KEY
    ? process.env.NEXT_PUBLIC_UPLOAD_API_KEY
    : "free",
});

const Home: NextPage = () => {
  const [originalPhoto, setOriginalPhoto] = useState<string | null>(null);
  const [restoredImage, setRestoredImage] = useState<string | null>(null);
  const [loading, setLoading] = useState<boolean>(false);
  const [restoredLoaded, setRestoredLoaded] = useState<boolean>(false);
  const [sideBySide, setSideBySide] = useState<boolean>(false);
  const [error, setError] = useState<string | null>(null);
  const [photoName, setPhotoName] = useState<string | null>(null);
  const [operation, setOperation] = useState<string>("restore");
  const [customPrompt, setCustomPrompt] = useState<string>("");

  const fetcher = (url: string) => fetch(url).then((res) => res.json());
  const { data, mutate } = useSWR("/api/remaining", fetcher);
  const { data: session, status } = useSession();

  const options = {
    maxFileCount: 1,
    mimeTypes: ["image/jpeg", "image/png", "image/jpg"],
    editor: { images: { crop: false } },
    styles: { colors: { primary: "#000" } },
    onValidate: async (file: File): Promise<undefined | string> => {
      let isSafe = false;
      try {
        isSafe = await NSFWPredictor.isSafeImg(file);
        if (!isSafe) va.track("NSFW Image blocked");
      } catch (error) {
        console.error("NSFW predictor threw an error", error);
      }
      if (!isSafe) {
        return "Detected a NSFW image which is not allowed.";
      }
      if (data.remainingGenerations === 0) {
        return "No more generations left for the day.";
      }
      return undefined;
    },
  };

  const UploadDropZone = () => (
    <UploadDropzone
      uploader={uploader}
      options={options}
      onUpdate={(file) => {
        if (file.length !== 0) {
          setPhotoName(file[0].originalFile.originalFileName);
          setOriginalPhoto(file[0].fileUrl.replace("raw", "thumbnail"));
          // Don't auto-generate anymore - let user choose operation first
        }
      }}
      width="670px"
      height="250px"
    />
  );

  async function generatePhoto(fileUrl: string) {
    await new Promise((resolve) => setTimeout(resolve, 500));
    setLoading(true);
    setError(null);

    const res = await fetch("/api/generate", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        imageUrl: fileUrl,
        operation,
        customPrompt: operation === "custom" ? customPrompt : undefined
      }),
    });

    let newPhoto = await res.json();
    if (res.status !== 200) {
      setError(newPhoto);
    } else {
      mutate();
      setRestoredImage(newPhoto);
    }
    setLoading(false);
  }

  return (
    <div className="flex max-w-6xl mx-auto flex-col items-center justify-center py-2 min-h-screen">
      <Head>
        <title>AI Photo Enhancement Suite - Powered by Gemini</title>
        <link rel="icon" href="/favicon.ico" />
      </Head>

      <Header photo={session?.user?.image || undefined} />
      <main className="flex flex-1 w-full flex-col items-center justify-center text-center px-4 mt-4 sm:mb-0 mb-8">
        <a
          href="https://twitter.com/nutlope/status/1626074563481051136"
          target="_blank"
          rel="noreferrer"
          className="border rounded-2xl py-1 px-4 text-slate-500 text-sm mb-5 hover:text-slate-600 transition duration-300 ease-in-out"
        >
          <span className="font-semibold">Powered by Gemini AI</span> - Next-gen photo enhancement
        </a>
        <h1 className="mx-auto max-w-4xl font-display text-4xl font-bold tracking-normal text-slate-900 sm:text-6xl mb-5">
          AI Photo Enhancement Suite
        </h1>
        <p className="text-slate-600 text-lg mb-5 max-w-2xl">
          Restore, colorize, enhance, and transform your photos with cutting-edge AI
        </p>
        {status === "authenticated" && data && (
          <p className="text-slate-500">
            You have{" "}
            <span className="font-semibold">
              {data.remainingGenerations} generations
            </span>{" "}
            left today. Your generation
            {Number(data.remainingGenerations) > 1 ? "s" : ""} will renew in{" "}
            <span className="font-semibold">
              {data.hours} hours and {data.minutes} minutes.
            </span>
          </p>
        )}
        <div className="flex justify-between items-center w-full flex-col mt-4">
          <Toggle
            className={`${restoredLoaded ? "visible mb-6" : "invisible"}`}
            sideBySide={sideBySide}
            setSideBySide={(newVal) => setSideBySide(newVal)}
          />
          {restoredLoaded && sideBySide && (
            <CompareSlider
              original={originalPhoto!}
              restored={restoredImage!}
            />
          )}
          {status === "loading" ? (
            <div className="max-w-[670px] h-[250px] flex justify-center items-center">
              <Rings
                height="100"
                width="100"
                color="black"
                radius="6"
                wrapperStyle={{}}
                wrapperClass=""
                visible={true}
                ariaLabel="rings-loading"
              />
            </div>
          ) : status === "authenticated" && !originalPhoto ? (
            <UploadDropZone />
          ) : (
            !originalPhoto && (
              <div className="h-[250px] flex flex-col items-center space-y-6 max-w-[670px] -mt-8">
                <div className="max-w-xl text-gray-600">
                  Sign in below with Google to create a free account and restore
                  your photos today. You will be able to restore 5 photos per
                  day for free.
                </div>
                <button
                  onClick={() => signIn("google")}
                  className="bg-gray-200 text-black font-semibold py-3 px-6 rounded-2xl flex items-center space-x-2"
                >
                  <Image
                    src="/google.png"
                    width={20}
                    height={20}
                    alt="google's logo"
                  />
                  <span>Sign in with Google</span>
                </button>
              </div>
            )
          )}
          {originalPhoto && !restoredImage && (
            <div className="flex flex-col items-center space-y-6 max-w-[670px]">
              <Image
                alt="original photo"
                src={originalPhoto}
                className="rounded-2xl"
                width={475}
                height={475}
              />

              {!loading && (
                <div className="w-full space-y-4">
                  <div>
                    <label className="block text-left text-sm font-medium text-gray-700 mb-2">
                      Choose Enhancement Type:
                    </label>
                    <select
                      value={operation}
                      onChange={(e) => setOperation(e.target.value)}
                      className="w-full px-4 py-3 rounded-xl border border-gray-300 focus:ring-2 focus:ring-black focus:border-transparent text-base"
                    >
                      <option value="restore">Restore Old/Damaged Photo</option>
                      <option value="colorize">Colorize Black & White</option>
                      <option value="enhance">Enhance Quality & Clarity</option>
                      <option value="remove-defects">Remove Scratches & Defects</option>
                      <option value="remove-background">Remove Background</option>
                      <option value="custom">Custom Edit (Advanced)</option>
                    </select>
                  </div>

                  {operation === "custom" && (
                    <div>
                      <label className="block text-left text-sm font-medium text-gray-700 mb-2">
                        Describe what you want to do:
                      </label>
                      <textarea
                        value={customPrompt}
                        onChange={(e) => setCustomPrompt(e.target.value)}
                        placeholder="E.g., 'Make the background more vibrant' or 'Add a warm sunset lighting effect'"
                        className="w-full px-4 py-3 rounded-xl border border-gray-300 focus:ring-2 focus:ring-black focus:border-transparent text-base resize-none"
                        rows={3}
                      />
                    </div>
                  )}

                  <button
                    onClick={() => generatePhoto(originalPhoto)}
                    disabled={operation === "custom" && !customPrompt.trim()}
                    className="w-full bg-black rounded-xl text-white font-medium px-6 py-3 hover:bg-black/80 transition disabled:opacity-50 disabled:cursor-not-allowed"
                  >
                    Process Photo with AI
                  </button>

                  <div className="text-sm text-gray-500 text-left">
                    {operation === "restore" && "✨ Repairs damage, removes scratches, and restores faded photos"}
                    {operation === "colorize" && "🎨 Adds natural, historically accurate colors to B&W photos"}
                    {operation === "enhance" && "⚡ Increases sharpness, clarity, and overall quality"}
                    {operation === "remove-defects" && "🔧 Removes spots, stains, tears, and imperfections"}
                    {operation === "remove-background" && "🖼️ Removes or replaces the photo background"}
                    {operation === "custom" && "🎯 Advanced: Tell the AI exactly what you want"}
                  </div>
                </div>
              )}
            </div>
          )}
          {restoredImage && originalPhoto && !sideBySide && (
            <div className="flex sm:space-x-4 sm:flex-row flex-col">
              <div>
                <h2 className="mb-1 font-medium text-lg">Original Photo</h2>
                <Image
                  alt="original photo"
                  src={originalPhoto}
                  className="rounded-2xl relative"
                  width={475}
                  height={475}
                />
              </div>
              <div className="sm:mt-0 mt-8">
                <h2 className="mb-1 font-medium text-lg">
                  {operation === "restore" && "Restored Photo"}
                  {operation === "colorize" && "Colorized Photo"}
                  {operation === "enhance" && "Enhanced Photo"}
                  {operation === "remove-defects" && "Cleaned Photo"}
                  {operation === "remove-background" && "Edited Photo"}
                  {operation === "custom" && "Edited Photo"}
                </h2>
                <a href={restoredImage} target="_blank" rel="noreferrer">
                  <Image
                    alt="processed photo"
                    src={restoredImage}
                    className="rounded-2xl relative sm:mt-0 mt-2 cursor-zoom-in"
                    width={475}
                    height={475}
                    onLoadingComplete={() => setRestoredLoaded(true)}
                  />
                </a>
              </div>
            </div>
          )}
          {loading && (
            <button
              disabled
              className="bg-black rounded-full text-white font-medium px-4 pt-2 pb-3 mt-8 hover:bg-black/80 w-40"
            >
              <span className="pt-4">
                <LoadingDots color="white" style="large" />
              </span>
            </button>
          )}
          {error && (
            <div
              className="bg-red-100 border border-red-400 text-red-700 px-4 py-3 rounded-xl mt-8 max-w-[575px]"
              role="alert"
            >
              <div className="bg-red-500 text-white font-bold rounded-t px-4 py-2">
                Please try again in 24 hours
              </div>
              <div className="border border-t-0 border-red-400 rounded-b bg-red-100 px-4 py-3 text-red-700">
                {error}
              </div>
            </div>
          )}
          <div className="flex space-x-2 justify-center">
            {originalPhoto && !loading && (
              <button
                onClick={() => {
                  setOriginalPhoto(null);
                  setRestoredImage(null);
                  setRestoredLoaded(false);
                  setError(null);
                  setOperation("restore");
                  setCustomPrompt("");
                }}
                className="bg-black rounded-full text-white font-medium px-4 py-2 mt-8 hover:bg-black/80 transition"
              >
                Upload New Photo
              </button>
            )}
            {restoredLoaded && (
              <button
                onClick={() => {
                  downloadPhoto(restoredImage!, appendNewToName(photoName!));
                }}
                className="bg-white rounded-full text-black border font-medium px-4 py-2 mt-8 hover:bg-gray-100 transition"
              >
                Download Enhanced Photo
              </button>
            )}
          </div>
        </div>
      </main>
      <Footer />
    </div>
  );
};

export default Home;
