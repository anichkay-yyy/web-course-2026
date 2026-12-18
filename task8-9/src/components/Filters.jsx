import React from "react";
import { filters, orders } from "../tasks";

export function Filters({ filter, order, onFilter, onOrder }) {
  return (
    <nav>
      {Object.keys(filters).map((name) => (
        <button
          key={name}
          aria-pressed={name === filter}
          onClick={() => onFilter(name)}
        >
          {name}
        </button>
      ))}
      <select
        aria-label="Сортировка"
        value={order}
        onChange={(event) => onOrder(event.target.value)}
      >
        {Object.keys(orders).map((name) => (
          <option key={name}>{name}</option>
        ))}
      </select>
    </nav>
  );
}
