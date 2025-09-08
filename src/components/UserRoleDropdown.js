import { DropdownButton, Dropdown, ButtonGroup, Button, SplitButton } from "react-bootstrap";

export function UserRoleDropDown({userRole, setUserRole}) {

    function handleSelect(role) {
        setUserRole(role);
    }

    const title = {
        "": "Select user role",
        "public": "Public User",
        "owner": "Shelter Owner",
    }

    return (
        <SplitButton title={title[userRole]}>
            <Dropdown.Item onClick={() => handleSelect("public")}>Public User</Dropdown.Item>
            <Dropdown.Item onClick={() => handleSelect("owner")}>Shelter Owner</Dropdown.Item>
        </SplitButton>
    );
}