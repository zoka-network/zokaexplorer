import { useState, type FormEvent } from "react";
import { useNavigate } from "react-router-dom";
import { handOver, holdsViewKey, isPublicQuery } from "@/lib/viewkey";
import { ADDRESS_NAME, ADDRESS_PREFIX, MAINNET } from "@/lib/config";

const SearchBar = ({ autoFocus = false }: { autoFocus?: boolean }) => {
  const [query, setQuery] = useState("");
  const [refused, setRefused] = useState(false);
  const navigate = useNavigate();
  const submit = (event: FormEvent) => {
    event.preventDefault();
    const value = query.trim();
    if (!value) return;
    // A view key never goes into a URL: it is handed to the wallet page in memory.
    if (holdsViewKey(value)) {
      handOver(value.replace(/^["'`\s]+|["'`\s]+$/g, ""));
      setQuery("");
      navigate("/wallet");
      return;
    }
    if (!isPublicQuery(value)) {
      setRefused(true);
      return;
    }
    navigate(`/search/${encodeURIComponent(value)}`);
  };
  return (
    <>
    <form className="scan-search" onSubmit={submit} role="search">
      <input
        value={query}
        onChange={(event) => {
          setQuery(event.target.value);
          setRefused(false);
        }}
        placeholder={`Block height, block hash or ${ADDRESS_NAME} (${ADDRESS_PREFIX}…)`}
        aria-label="Search the chain"
        spellCheck={false}
        autoFocus={autoFocus}
      />
      <button type="submit">Search</button>
    </form>
    {refused && (
      <p className="scan-notice" role="alert">
        Search a block height, a block hash or payment id (64 hex characters) or{" "}
        {MAINNET ? "an address" : "a short address"} ({ADDRESS_PREFIX}…).
      </p>
    )}
    </>
  );
};

export default SearchBar;
