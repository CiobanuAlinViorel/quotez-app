import { Moon, Sun } from 'lucide-react'
import { Link } from 'react-router-dom'

const Header = ({ dark, user, onLogout, handleChangeTheme }) => {
  return (
    <header className={`flex justify-between items-center p-4 shadow-md montserrat-font ${!dark ? "bg-secondary color-primary shadow-[#4ECDC4]" : "bg-primary color-secondary shadow-blue-950"}`} >
      <h1 className="poppins-bold text-3xl "><Link to={"/"}>QuotezApp</Link></h1>
      <nav className={`flex gap-4 ${!dark ? "text-gray-700" : "text-amber-50"}`} >
        <Link to={"/quote-list"} className={`${!dark ? "hover:text-gray-800" : "hover:text-amber-200"} hover:underline hover:decoration-solid hover:transition hover:duration-200 hover:shadow-md hover:ease-in-out hover:shadow-black p-3`}>Quotes List</Link>
        <Link to={"/add-quote"} className={`${!dark ? "hover:text-gray-800" : "hover:text-amber-200"} hover:underline hover:decoration-solid hover:transition hover:duration-200 hover:shadow-md hover:ease-in-out hover:shadow-black p-3`}>Add Quote</Link>
      </nav>
      <div className="flex items-center gap-4">
        {user && (
          <>
            <span className="text-sm hidden md:inline">{user.email}</span>
            <button onClick={onLogout} className="cursor-pointer hover:underline">Log out</button>
          </>
        )}
        {user === null && <Link to="/login" className="hover:underline">Log in</Link>}
        <button onClick={handleChangeTheme} aria-label={dark ? 'Activează tema deschisă' : 'Activează tema închisă'}>
          {!dark ? <Moon className='text-white hover:text-yellow-300 cursor-pointer transition ease-in-out duration-300 ' /> : <Sun className='text-amber-50 hover:text-amber-300 cursor-pointer ' />}
        </button>
      </div>
    </header>
  )
}

export default Header