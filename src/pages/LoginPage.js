import '../assets/styles/login.css';
import { register, login, getUserDetailsByEmail } from '../services/firebase/firebaseAuth';
import { useNavigate } from 'react-router-dom';
import { useState } from 'react';
import { TailChase } from 'ldrs/react';
import 'ldrs/react/TailChase.css';
import { UserRoleDropDown } from '../components/UserRoleDropdown';
import { Form, Button, Container, Card, Row, Col, Alert } from 'react-bootstrap';

function LoginPage() {
    const navigate = useNavigate();
    const [loginRegister, setLoginRegister] = useState("Login");
    const [isLoading, setIsLoading] = useState(false);
    const [userRole, setUserRole] = useState("");
    const [user, setUser] = useState(null);
    const [form, setForm] = useState({ email: '', password: '' });
    const [error, setError] = useState("");
    const hintDict = {
        Login: "Don't already have an account? Click here to ",
        Register: "Already have an account? Click here to "
    };
    const hintText = hintDict[loginRegister];
    const buttonAction = (loginRegister == "Login") ? loginAction : registerAction;
    const hintButtonText = (loginRegister == "Register") ? " login" : " register";

    async function loginAction(e) {
        e.preventDefault();
        setIsLoading(true);
        setError("");
        try {
            const user = await login(form.email, form.password);
            if (user == null) {
                setError("Login failed. Please check your credentials.");
                setIsLoading(false);
                return;
            }
            setIsLoading(false);
            localStorage.setItem('user', JSON.stringify(user));
            const path = "/" + user.userType + "/home";
            navigate(path, { state: user });
        } catch (err) {
            setError("Login failed. Please check your credentials.");
            setIsLoading(false);
        }
    }

    async function registerAction(e) {
        e.preventDefault();
        setIsLoading(true);
        setError("");
        try {
            const result = await register(userRole, form.email, form.password);
            if (result == -1) {
                setError("Email already in use.");
                setIsLoading(false);
                return;
            }
            setIsLoading(false);
            setLoginRegister("Login");
            setForm({ email: '', password: '' });
        } catch (err) {
            setError("Registration failed. Please try again.");
            setIsLoading(false);
        }
    }

    function switchLoginRegister() {
        switch (loginRegister) {
            case "Login": setLoginRegister("Register"); break;
            case "Register": setLoginRegister("Login"); break;
            default: break;
        }
        setError("");
    }

    function handleInputChange(e) {
        const { name, value } = e.target;
        setForm(prev => ({ ...prev, [name]: value }));
    }

    return (
        <Container className="d-flex align-items-center justify-content-center min-vh-100" style={{width: "60vw"}}>
            <Row className="w-100 justify-content-center" style={{height: "65vh"}}>
                <Col xs={12} sm={8} md={6} lg={5} xl={4} className="w-100">
                    <Card className="shadow-lg p-4 h-100 d-flex flex-column justify-content-between">
                        <Card.Body className="d-flex flex-column flex-grow-1">
                            <h2 className="mb-4 text-center">{loginRegister}</h2>
                            <div className="hintText text-center mb-3">
                                <span>{hintText}</span>
                                <Button variant="link" className="p-0 ms-1 align-baseline" onClick={switchLoginRegister}>{hintButtonText}</Button>
                            </div>
                            {error && <Alert variant="danger">{error}</Alert>}
                            <Form onSubmit={buttonAction} className="flex-grow-1 d-flex flex-column justify-content-between">
                                {loginRegister === "Register" && (
                                    <Form.Group className="mb-4 mt-2">
                                        <Form.Label>User Role</Form.Label>
                                        <UserRoleDropDown setUserRole={setUserRole} userRole={userRole} />
                                    </Form.Group>
                                )}
                                <Form.Group className={"mb-4" + (loginRegister === "Register" ? "" : " mt-5")} controlId="formEmail">
                                    <Form.Label>Email address</Form.Label>
                                    <Form.Control
                                        type="email"
                                        placeholder="Enter email"
                                        name="email"
                                        value={form.email}
                                        onChange={handleInputChange}
                                        required
                                    />
                                </Form.Group>
                                <Form.Group className="mb-4" controlId="formPassword">
                                    <Form.Label>Password</Form.Label>
                                    <Form.Control
                                        type="password"
                                        placeholder="Password"
                                        name="password"
                                        value={form.password}
                                        onChange={handleInputChange}
                                        required
                                    />
                                </Form.Group>
                                <div className="d-grid gap-2 mt-auto">
                                    {!isLoading && <Button variant="primary" type="submit" className="py-2">{loginRegister}</Button>}
                                    {isLoading && <div className="text-center"><TailChase size="30" /></div>}
                                </div>
                            </Form>
                        </Card.Body>
                    </Card>
                </Col>
            </Row>
        </Container>
    );
}

export default LoginPage;