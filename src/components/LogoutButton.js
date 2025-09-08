import { getAuth, signOut } from "firebase/auth";
import { useNavigate } from "react-router-dom";
import { Button } from "react-bootstrap";

function LogoutButton () {
    const navigate = useNavigate();

    function logout() {
        const auth = getAuth();
        signOut(auth).then(() => {
            localStorage.removeItem('user');
            console.log("Signing out");
            navigate("/");
        }).catch((error) => {
            console.log(error);
        });
    }

    return (
        <Button className="btn-primary" onClick={logout}>Logout</Button>
    );
}

export default LogoutButton;