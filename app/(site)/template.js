// Sahifalar orasida yumshoq o'tish: har bir navigatsiyada kontent yengil
// siljish va xiralashish bilan paydo bo'ladi (faqat CSS, qurilmani qotirmaydi).
export default function SiteTemplate({ children }) {
  return <div className="page-enter">{children}</div>;
}
