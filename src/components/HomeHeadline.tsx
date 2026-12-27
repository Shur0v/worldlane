const defaultHeadline = /^where fashion, culture,? and creativity meet\.$/i;

export function HomeHeadline({ title }: { title?: string }) {
  if (title === 'Your Gateway to Global Opportunities')
    return (
      <h1 className="max-[336px]:-mx-2">
        Your Gateway to
        <br /> Global Opportunities
      </h1>
    );
  if (title && !defaultHeadline.test(title.trim().replace(/\s+/g, ' '))) {
    return <h1>{title}</h1>;
  }

  return (
    <h1 className="max-[336px]:-mx-2">
      Where fashion, culture, and
      <br /> creativity meet.
    </h1>
  );
}
