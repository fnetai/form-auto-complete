import React from "react";

import Form from '../src';

const countries = ["Austria", "Belgium", "Denmark", "Finland", "France", "Germany", "Greece", "Ireland", "Italy", "Netherlands", "Norway", "Poland", "Portugal", "Spain", "Sweden", "Switzerland", "Türkiye", "United Kingdom"];

// A page to look at the list with: open it with ?show=<name>.
const shows = {
  country: { title: "Where do you live?", input: { options: countries, placeholder: "Type to search", required: true } },
  year: { title: "In which year were you born?", input: { options: Array.from({ length: 80 }, (_, index) => String(2010 - index)), placeholder: "1984", limit: 6 } },
  free: { title: "Which city?", description: "Pick one, or type your own.", input: { options: ["Amsterdam", "Ankara", "Berlin", "Istanbul", "Paris"], freeSolo: true } }
};

export default function App() {
  const name = new URLSearchParams(window.location.search).get("show") || "country";
  const [answer, setAnswer] = React.useState();
  const [sent, setSent] = React.useState(false);

  if (sent) {
    return <Form key="sent" title="Thank you" description={`The answer was ${JSON.stringify(answer)}.`} input={{ options: [], disabled: true }} controls={[{ title: "Again", action: () => setSent(false) }]} />;
  }

  return <Form key={name} {...(shows[name] || shows.country)} actionAnswer={(value) => { setAnswer(value); setSent(true); }} />;
}
