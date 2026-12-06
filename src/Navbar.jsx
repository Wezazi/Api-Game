
import {Link, useLocation} from "react-router-dom";
import "./index.css";

function Navbar(){
    let location = useLocation();
    location = location.pathname;
    

    if(location.length == 1){
        location = "Home"; 
    }
    else{
        let index = location.lastIndexOf("/") + 1;
        location = location.slice(index);
    }

    return(
        <>
            
            <div className="cyber-nav-wrapper">
                <nav className="cyber-nav">
                    <a href="#" className="current orbitron-font">{location}</a>
                    <ul className="cyber-nav__links orbitron-font">
                        <li><Link className="cyber-nav__link" to="/game">Game</Link></li>
                        <li><Link className="cyber-nav__link" to="/registration">Registration</Link></li>
                        <li><Link className="cyber-nav__link" to="/login">Login</Link></li>
                        {/*<li><Link to="/about">About</Link></li>*/}
                        <li><Link className="cyber-nav__link" to="/">Home</Link></li>

                    </ul>
                </nav>
            </div>

        </>
    )

};
export default Navbar;