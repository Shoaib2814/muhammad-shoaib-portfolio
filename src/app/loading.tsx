export default function Loading() {
  return (
    <div className="min-h-screen bg-[#FFFFFF] dark:bg-[#171126] p-6 md:p-10">
      <div className="mx-auto max-w-7xl space-y-8 animate-pulse">
        <div className="h-16 rounded-full bg-[#24113F]/10" />
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-center pt-6">
          <div className="lg:col-span-7 space-y-5">
            <div className="h-8 w-44 rounded-full bg-[#E6D9FF]" />
            <div className="h-16 w-4/5 rounded-2xl bg-[#F3EEFF]" />
            <div className="h-6 w-3/5 rounded-xl bg-[#F3EEFF]" />
            <div className="flex gap-3 pt-2">
              <div className="h-12 w-44 rounded-full bg-[#E6D9FF]" />
              <div className="h-12 w-36 rounded-full bg-[#F3EEFF]" />
            </div>
          </div>
          <div className="lg:col-span-5 flex justify-center">
            <div className="h-80 w-80 rounded-full bg-[#E6D9FF]/60" />
          </div>
        </div>
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4 pt-4">
          {[1, 2, 3, 4].map((i) => (
            <div key={i} className="h-24 rounded-3xl bg-[#F3EEFF]" />
          ))}
        </div>
      </div>
    </div>
  );
}
