import { Col, Container, Row, Card, Badge, Alert, Button } from "react-bootstrap";
import { DonationTsx, DonationStatistics, DonationChart, Expense, AddExpenseModal } from "../../components/Donation";
import { useState, useEffect } from "react";
import { realTimeGetDonationsByShelter, getExpensesByShelter } from "../../services/firebase/donationDB";
import { useOutletContext } from "react-router-dom";

export function ViewDonationPage() {
  const { ownedShelter, reload, setReload } = useOutletContext();
  const shelterId = ownedShelter?.id || null;

  const [donations, setDonations] = useState([]);
  const [expenses, setExpenses] = useState([]);
  const [listType, setListType] = useState("donations");

  const [addingExpense, setAddingExpense] = useState(false);

  useEffect(() => {
    const fetchDonations = async () => {
      const unsubscribe = realTimeGetDonationsByShelter(shelterId, (donations) => {
        setDonations(donations);
      });
      return () => unsubscribe();
    };
    const fetchExpenses = async () => {
      const expenses = await getExpensesByShelter(shelterId);
      setExpenses(expenses);
    };
    if (shelterId){
      fetchDonations();
      fetchExpenses();
    }
  }, [shelterId, reload]);

  useEffect(() => console.log("expenseS", expenses), [expenses]);
  useEffect(() => console.log("donations", donations), [donations]);

  return (
    <Container className="py-4" style={{width: '80vw'}}>
      <AddExpenseModal shelterId={shelterId} show={addingExpense} setShow={setAddingExpense} reload={reload} setReload={setReload}/>
      <Row>
        <Col lg={5}>
          {/* Statistics Card */}
          <DonationStatistics donations={donations} fundsBalance={ownedShelter?.fundsBalance || 0} expenses={expenses}/>
          <DonationChart donations={donations} expenses={expenses}/>
        </Col>

        <Col lg={7}>
          <div className="d-flex justify-content-between align-items-center mb-4">
            <div className="d-flex justify-content-start align-items-center gap-2">
              <h2 className="text-primary mb-0 me-2">All Donations</h2>
              <Button variant="outline-primary" size="sm" active={listType === "donations"} onClick={() => setListType("donations")}>Donations</Button>
              <Button variant="outline-danger" size="sm" active={listType === "expenses"} onClick={() => setListType("expenses")}>Expenses</Button>
            </div>
            {listType === "donations" && (
              <Badge bg="warning" text="dark" className="fs-6">
                {donations.length} donations
              </Badge>
            )}
            {listType === "expenses" && (
              <div className="d-flex gap-2">
                <Button onClick={() => setAddingExpense(true)}>Add Expenses</Button>
                <Badge bg="warning" text="dark" className="fs-6">
                  {expenses.length} expenses
                </Badge>
              </div>
            )}
          </div>
          
          <div className="d-flex flex-column gap-3 overflow-auto" style={{
            maxHeight: '76vh',
            scrollbarWidth: 'none', /* Firefox */
            msOverflowStyle: 'none', /* Internet Explorer 10+ */
          }}>
            <style>
              {`
                .d-flex.flex-column.gap-3.overflow-auto::-webkit-scrollbar {
                  display: none; /* Chrome, Safari, Opera */
                }
              `}
            </style>
            {listType === "donations" && (
              <>
                {!donations.length && <Alert variant="info">No donations found.</Alert>}
                {donations.map((donation) => (
                  <DonationTsx key={donation.docId} donation={donation} />
                ))}
              </>
            )}
            {listType === "expenses" && (
              <>
                {!expenses.length && <Alert variant="info">No expenses found.</Alert>}
                {expenses.map((expense) => (
                  <Expense key={expense.docId} expense={expense} />
                ))}
              </>
            )}
          </div>
        </Col>
      </Row>
    </Container>
  );
}