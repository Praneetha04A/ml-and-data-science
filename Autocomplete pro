import React from "react";

function Autocomplete() {
  const [value, setValue] = React.useState("");

  const suggestions = [
    "Revenue",
    "Expenses",
    "Profit",
    "Transactions",
    "Analytics",
    "Predictions",
  ];

  const filteredSuggestions = suggestions.filter((item) =>
    item.toLowerCase().includes(value.toLowerCase())
  );

  return (
    <div style={{ width: "100%", maxWidth: "400px" }}>
      <input
        type="text"
        value={value}
        onChange={(e) => setValue(e.target.value)}
        placeholder="Search financial data..."
        style={{
          width: "100%",
          padding: "12px",
          border: "1px solid #ccc",
          borderRadius: "8px",
        }}
      />

      {value && (
        <ul>
          {filteredSuggestions.map((item) => (
            <li
              key={item}
              onClick={() => setValue(item)}
              style={{ padding: "8px", cursor: "pointer" }}
            >
              {item}
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}

export default Autocomplete;

