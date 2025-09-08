import { Alert } from "react-bootstrap";
import { useNavigate } from "react-router-dom";

export function RegisterShelterAlert({setRegistering}) {
    const navigate = useNavigate();
    const handleClick = () => {
        navigate("/owner/register-shelter");
        setRegistering(true);
    }

    return (
        <Alert variant="info">
            <Alert.Heading>One more step!</Alert.Heading>
            <p>
                You have yet to register your shelter, click <Alert.Link onClick={handleClick}>
                here</Alert.Link> to complete your registration. You need this step to access all the functionalities.
            </p>
        </Alert>
    );
}