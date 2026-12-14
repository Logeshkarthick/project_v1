export const CenteredLoader = ({ text }: { text: string }) => {
  return (
    <div className="flex flex-col items-center justify-center h-[300px] text-gray-600">
      <div
        className="
          w-10 h-10 mb-3
          border-4 border-gray-300
          border-t-[#0077b6]
          rounded-full
          animate-spin
        "
      />
      <p className="text-sm font-medium">{text}</p>
    </div>
  );
};