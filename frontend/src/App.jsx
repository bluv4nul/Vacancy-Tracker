import { useState, useEffect } from "react";
import "./App.css";

function App() {
  const [vacancies, setVacancies] = useState([]);
  const [responseError, setResponseError] = useState(null);

  useEffect(() => {
    async function loadVacancies() {
      try {
        const response = await fetch("/vacancies");
        if (!response.ok) {
          throw new Error(`Ошибка HTTP: ${response.status}`);
        }
        const data = await response.json();
        setVacancies(data);
      } catch (error) {
        setResponseError(error);
      }
    }
    loadVacancies();
  }, []);

  if (responseError) {
    return (
      <>
        <h1>Мои вакансии</h1>
        <p>Не удалось загрузить вакансии</p>
      </>
    );
  }

  return (
    <>
      <h1>Мои вакансии</h1>
      <ul>
        {vacancies.map((vacancy) => {
          return (
            <li key={vacancy.id}>
              {vacancy.title} - {vacancy.companyName}
            </li>
          );
        })}
      </ul>
    </>
  );
}

export default App;
