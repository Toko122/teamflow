import Link from "next/link"

export default function NotFound() {
    return (
        <>
            <style>
                {`
                    @import url('https://fonts.googleapis.com/css2?family=Geist:wght@100..900&display=swap');
                    *{ font-family: "Geist", sans-serif; }
                `}
            </style>

            <div className="w-full min-h-[100dvh] bg-zinc-100 flex items-center justify-center p-4">
                <div className="w-full max-w-[600px] bg-white border border-zinc-200 rounded-[20px] shadow-[0_4px_16px_rgba(0,0,0,0.06)] flex flex-col items-center text-center px-6 py-12 md:px-12">
                    <h1 className="text-8xl md:text-9xl font-semibold text-violet-600 leading-none">404</h1>
                    <div className="h-1 w-16 rounded-full bg-violet-500 my-6"></div>
                    <p className="text-2xl md:text-3xl font-medium text-zinc-800">Page Not Found</p>
                    <p className="text-sm md:text-base mt-4 text-zinc-500 max-w-md">
                        The page you are looking for might have been removed, had its name changed, or is temporarily unavailable.
                    </p>

                    <div className="flex flex-col sm:flex-row w-full sm:w-auto gap-3 mt-8">
                        <Link href="/" className="bg-zinc-950 hover:bg-zinc-900 text-white text-sm px-7 py-3.5 rounded-full active:scale-95 transition-all">
                            Return Home
                        </Link>
                        <Link href="/features/contact/page" className="border border-zinc-200 hover:border-violet-600 hover:text-violet-600 text-zinc-800 text-sm px-7 py-3.5 rounded-full active:scale-95 transition-all">
                            Contact support
                        </Link>
                    </div>
                </div>
            </div>
        </>
    )
}