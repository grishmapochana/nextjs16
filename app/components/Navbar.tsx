import Image from "next/image";
import Link from "next/link";

const Navbar = () => {
  return (
    <header className="flex flex-row justify-between items-center">
      <nav>
        <Link className="logo" href="/">
          <Image src="/icons/logo.png" alt="Logo" width={32} height={32} />
          Dev Events
        </Link>

        <ul>
          <Link href="/">Home</Link>

          <Link href="/">Events</Link>

          <Link href="/">Create Event</Link>
        </ul>
      </nav>
    </header>
  );
};

export default Navbar;
