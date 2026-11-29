import Image from 'next/image'

/** Decorative illustration in the profile card's bottom-left corner (desktop only). */
function PictureComponent() {
  return (
    <Image
      src="/images/Group 1000005619.png"
      alt=""
      aria-hidden="true"
      width={500}
      height={400}
      className="pointer-events-none absolute bottom-0 left-0 hidden h-auto w-56 rounded-bl-3xl lg:block xl:w-64"
    />
  )
}

export default PictureComponent
