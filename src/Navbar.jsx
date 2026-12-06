
import { Link } from "react-router-dom";

function Navbar(){
    return(
        <>
            <nav>
                <ul>
                    <li><Link to="/game">Game</Link></li>
                    <li><Link to="/registration">Registration</Link></li>
                    <li><Link to="/login">Login</Link></li>
                    {/*<li><Link to="/about">About</Link></li>*/}
                    <li><Link to="/">Home</Link></li>


                </ul>
            </nav>

        </>
    )

};
export default Navbar;