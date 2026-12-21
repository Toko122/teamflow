export default function Testimonial() {
    return (
        <div className="flex lg:flex-row flex-col gap-4 items-center justify-center text-slate-800">
            <div className="flex items-center mt-2">
                <div className="relative group flex flex-col items-center">
                    <img src="https://images.unsplash.com/photo-1633332755192-727a05c4013d?q=80&w=200" alt="image"
                        className="w-12 h-12 rounded-full border-4 border-white hover:-translate-y-1 transition hover:scale-110" />
                </div>
                <div className="relative group flex flex-col items-center">
                    <img src="https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?q=80&w=200" alt="image"
                        className="w-12 h-12 rounded-full border-4 border-white hover:-translate-y-1 transition hover:scale-110" />
                </div>
                <div className="relative group flex flex-col items-center">
                    <img src="https://images.unsplash.com/photo-1438761681033-6461ffad8d80?q=80&w=200&h=200&auto=format&fit=crop"
                        alt="image" className="w-12 h-12 rounded-full border-4 border-white hover:-translate-y-1 transition hover:scale-110" />
                </div>
                <div className="relative group flex flex-col items-center">
                    <img src="https://randomuser.me/api/portraits/men/75.jpg" alt="image"
                        className="w-12 h-12 rounded-full border-4 border-white hover:-translate-y-1 transition hover:scale-110" />
                </div>
            </div>

            <p className="text-sm font-semibold text-white/90">Trusted by teams who want to work smarter.</p>
        </div>
    );
};