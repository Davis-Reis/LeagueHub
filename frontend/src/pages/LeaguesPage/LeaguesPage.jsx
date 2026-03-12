import { useLeagueStore } from "../../stores/league.store";
import { useEffect, useState } from "react";
import Navbar from "../../components/Navbar";
import LeaguesTable from "../../components/LeaguesPage/LeaguesTable";
import SportFilter from "../../components/LeaguesPage/SportFilter";

const LeaguesPage = () => {
  const { leagues, getAllLeagues } = useLeagueStore();
  const [selectedSport, setSelectedSport] = useState("");

  useEffect(() => {
    getAllLeagues();
  }, []);

  const sports = [...new Set(leagues.map((l) => l.sportType))];
  const filteredLeagues =
    selectedSport === ""
      ? leagues
      : leagues.filter((l) => l.sportType === selectedSport);

  return (
    <div style={{ minHeight: "100vh", background: "var(--black)" }}>
      <Navbar />

      <div
        style={{
          maxWidth: "1200px",
          margin: "0 auto",
          padding: "3rem 4rem",
        }}
      >
        {/* Header */}
        <div style={{ marginBottom: "3rem" }}>
          <div
            style={{
              fontSize: "0.75rem",
              textTransform: "uppercase",
              letterSpacing: "0.2em",
              color: "var(--white-muted)",
              marginBottom: "0.5rem",
            }}
          >
            Discover
          </div>
          <h1
            style={{
              fontFamily: "'Bebas Neue', sans-serif",
              fontSize: "3rem",
              marginBottom: "1rem",
            }}
          >
            BROWSE <span style={{ color: "var(--green)" }}>LEAGUES</span>
          </h1>
          <p style={{ color: "var(--white-dim)", maxWidth: "500px" }}>
            Find and join leagues in your area. Filter by sport to find the perfect match.
          </p>
        </div>

        {/* Filter */}
        <div
          style={{
            marginBottom: "2rem",
            display: "flex",
            alignItems: "center",
            gap: "1rem",
          }}
        >
          <span
            style={{
              fontSize: "0.75rem",
              textTransform: "uppercase",
              letterSpacing: "0.1em",
              color: "var(--white-muted)",
            }}
          >
            Filter by:
          </span>
          <SportFilter
            sports={sports}
            selectedSport={selectedSport}
            setSelectedSport={setSelectedSport}
          />
        </div>

        {/* Content */}
        <div
          style={{
            background: "var(--charcoal)",
            border: "1px solid var(--grey)",
          }}
        >
          <div
            style={{
              padding: "1.25rem 1.5rem",
              borderBottom: "1px solid var(--grey)",
              display: "flex",
              justifyContent: "space-between",
              alignItems: "center",
            }}
          >
            <h2
              style={{
                fontFamily: "'Bebas Neue', sans-serif",
                fontSize: "1.25rem",
                letterSpacing: "0.05em",
              }}
            >
              {selectedSport || "ALL"} LEAGUES
            </h2>
            <span style={{ fontSize: "0.75rem", color: "var(--white-muted)" }}>
              {filteredLeagues.length} {filteredLeagues.length === 1 ? "league" : "leagues"}
            </span>
          </div>

          {filteredLeagues.length === 0 ? (
            <div
              style={{
                padding: "4rem 2rem",
                textAlign: "center",
              }}
            >
              <div
                style={{
                  fontFamily: "'Bebas Neue', sans-serif",
                  fontSize: "4rem",
                  color: "var(--green)",
                  opacity: 0.2,
                  marginBottom: "1rem",
                }}
              >
                ?
              </div>
              <p style={{ color: "var(--white-muted)" }}>
                No leagues found{selectedSport ? ` for ${selectedSport}` : ""}.
              </p>
            </div>
          ) : (
            <div style={{ padding: "0.5rem" }}>
              <LeaguesTable leagues={filteredLeagues} />
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default LeaguesPage;
