import { useNavigate } from "react-router-dom";
import { useAuthStore } from "../../stores/auth.store";
import { useGameStore } from "../../stores/game.store";
import { useEffect, useRef, useState } from "react";
import Navbar from "../../components/Navbar";

const Container = ({ children, style = {} }) => (
  <div
    style={{
      maxWidth: "1400px",
      margin: "0 auto",
      padding: "0 4rem",
      ...style,
    }}
  >
    {children}
  </div>
);

const FeatureCard = ({ feature, index, isInView }) => {
  const [isHovered, setIsHovered] = useState(false);

  const baseDelay = isInView ? `${0.1 + index * 0.08}s` : "0s";

  return (
    <div
      style={{
        padding: "3rem",
        borderRight: (index + 1) % 3 !== 0 ? "1px solid var(--grey)" : "none",
        borderBottom: index < 3 ? "1px solid var(--grey)" : "none",
        cursor: "default",
        opacity: isInView ? 1 : 0,
        transform: isInView ? "translateY(0)" : "translateY(30px)",
        transition: `opacity 0.6s ease ${baseDelay}, transform 0.6s ease ${baseDelay}`,
        position: "relative",
      }}
      onMouseEnter={() => setIsHovered(true)}
      onMouseLeave={() => setIsHovered(false)}
    >
      {/* Background overlay for hover - separate element for performance */}
      <div
        style={{
          position: "absolute",
          inset: 0,
          background: "var(--slate)",
          opacity: isHovered ? 1 : 0,
          transition: "opacity 0.15s ease",
          pointerEvents: "none",
        }}
      />
      
      <div style={{ position: "relative", zIndex: 1 }}>
        <div
          style={{
            fontFamily: "'Bebas Neue', sans-serif",
            fontSize: "3rem",
            color: "var(--green)",
            opacity: isHovered ? 0.6 : 0.3,
            marginBottom: "1.25rem",
            transition: "opacity 0.15s ease",
          }}
        >
          {feature.num}
        </div>
        <h3 style={{ marginBottom: "1rem" }}>
          {feature.title}
        </h3>
        <p style={{ fontSize: "0.9rem", lineHeight: 1.7 }}>{feature.desc}</p>
      </div>
    </div>
  );
};

const useInView = (threshold = 0.3) => {
  const ref = useRef(null);
  const [isInView, setIsInView] = useState(false);

  useEffect(() => {
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          setIsInView(true);
        }
      },
      { threshold, rootMargin: "-50px 0px" }
    );

    if (ref.current) {
      observer.observe(ref.current);
    }

    return () => observer.disconnect();
  }, [threshold]);

  return [ref, isInView];
};

const LandingPage = () => {
  const navigate = useNavigate();
  const isAuthenticated = useAuthStore((s) => s.isAuthenticated);
  const { liveGames, getLiveGames } = useGameStore();

  const [featuresRef, featuresInView] = useInView(0.4);
  const [sportsRef, sportsInView] = useInView(0.5);
  const [howRef, howInView] = useInView(0.35);
  const [ctaRef, ctaInView] = useInView(0.5);

  // Fetch live games on mount
  useEffect(() => {
    const fetchLiveGames = async () => {
      try {
        await getLiveGames();
      } catch (error) {
        console.error("Failed to fetch live games:", error);
      }
    };

    fetchLiveGames();

    // Refresh live games every 5 seconds for more responsive updates
    const interval = setInterval(fetchLiveGames, 5000);
    return () => clearInterval(interval);
  }, [getLiveGames]);

  return (
    <div style={{ minHeight: "100vh", overflow: "hidden" }}>
      <Navbar />

      {/* HERO */}
      <section
        style={{
          minHeight: "calc(100vh - 80px)",
          display: "grid",
          gridTemplateColumns: "1fr 1fr",
          position: "relative",
        }}
      >
        {/* Left side - Content */}
        <div
          style={{
            display: "flex",
            justifyContent: "flex-start",
            alignItems: "center",
            paddingLeft: "max(4rem, calc((100vw - 1400px) / 2 + 4rem))",
            paddingRight: "3rem",
            paddingTop: "4rem",
            paddingBottom: "4rem",
          }}
        >
          <div
            style={{
              maxWidth: "500px",
              width: "100%",
              position: "relative",
              zIndex: 1,
            }}
          >
            <div
              className="fade-up delay-1"
              style={{
                fontSize: "0.75rem",
                textTransform: "uppercase",
                letterSpacing: "0.2em",
                color: "var(--green)",
                marginBottom: "1.5rem",
                fontWeight: 600,
              }}
            >
              Local Sports League Manager
            </div>

            <h1 className="slide-left delay-2">
              Run Your
              <br />
              <span style={{ color: "var(--green)" }}>League</span>
              <br />
              Like a Pro
            </h1>

            <p
              className="fade-up delay-3"
              style={{
                fontSize: "1.125rem",
                maxWidth: "400px",
                marginTop: "2rem",
                lineHeight: 1.7,
              }}
            >
              Teams. Schedules. Stats. Standings.
              <br />
              Everything in one place.
            </p>

            <div
              className="fade-up delay-4"
              style={{ display: "flex", gap: "1rem", marginTop: "2.5rem" }}
            >
              {!isAuthenticated ? (
                <>
                  <button className="primary" onClick={() => navigate("/signup")}>
                    Get Started
                  </button>
                  <button className="outline" onClick={() => navigate("/leagues")}>
                    View Leagues
                  </button>
                </>
              ) : (
                <button className="primary" onClick={() => navigate("/dashboard")}>
                  Dashboard
                </button>
              )}
            </div>
          </div>
        </div>

        {/* Right side - Visual (full width to edge) */}
        <div
          className="fade-in delay-2"
          style={{
            background: "var(--charcoal)",
            position: "relative",
            display: "flex",
            alignItems: "center",
            overflow: "hidden",
            paddingLeft: "4rem",
          }}
        >
          {/* Diagonal stripe - extends beyond */}
          <div
            style={{
              position: "absolute",
              top: 0,
              left: "-50%",
              width: "200%",
              height: "100%",
              background: `repeating-linear-gradient(
                -45deg,
                transparent,
                transparent 80px,
                var(--green) 80px,
                var(--green) 82px
              )`,
              opacity: 0.07,
            }}
          />

          {/* Field lines decoration - bottom right */}
          <svg
            style={{
              position: "absolute",
              bottom: "2rem",
              right: "2rem",
              width: "200px",
              opacity: 0.12,
              zIndex: 0,
            }}
            viewBox="0 0 100 60"
            fill="none"
            stroke="var(--green)"
            strokeWidth="0.5"
          >
            <rect x="5" y="5" width="90" height="50" />
            <line x1="50" y1="5" x2="50" y2="55" />
            <circle cx="50" cy="30" r="10" />
          </svg>

          {/* Big number - background decoration */}
          <div
            style={{
              fontFamily: "'Bebas Neue', sans-serif",
              fontSize: "clamp(15rem, 40vw, 25rem)",
              color: "var(--green)",
              opacity: 0.06,
              position: "absolute",
              right: "5%",
              top: "50%",
              transform: "translateY(-50%)",
              lineHeight: 0.8,
              zIndex: 0,
              pointerEvents: "none",
              userSelect: "none",
            }}
          >
            01
          </div>

          {/* Stats stack */}
          <div style={{ position: "relative", zIndex: 2, maxWidth: "300px" }}>
            {[
              { num: "500+", label: "Leagues" },
              { num: "10K", label: "Teams" },
              { num: "50K", label: "Players" },
            ].map((stat, i) => (
              <div
                key={i}
                className={`slide-right delay-${i + 3}`}
                style={{
                  display: "flex",
                  alignItems: "baseline",
                  gap: "1rem",
                  padding: "1.5rem 0",
                  borderBottom: i < 2 ? "1px solid var(--grey)" : "none",
                }}
              >
                <span
                  style={{
                    fontFamily: "'Bebas Neue', sans-serif",
                    fontSize: "4rem",
                    color: "var(--green)",
                    lineHeight: 1,
                    transition: "transform 0.3s ease",
                  }}
                >
                  {stat.num}
                </span>
                <span
                  style={{
                    fontSize: "0.875rem",
                    textTransform: "uppercase",
                    letterSpacing: "0.1em",
                    color: "var(--white-muted)",
                  }}
                >
                  {stat.label}
                </span>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* LIVE GAMES SECTION */}
      {liveGames.length > 0 && (
        <section
          style={{
            padding: "4rem 0",
            background: "var(--charcoal)",
            borderTop: "1px solid var(--grey)",
            borderBottom: "1px solid var(--grey)",
          }}
        >
          <Container>
            <div
              style={{
                display: "flex",
                alignItems: "center",
                justifyContent: "space-between",
                marginBottom: "2rem",
              }}
            >
              <div>
                <div
                  style={{
                    fontSize: "0.75rem",
                    textTransform: "uppercase",
                    letterSpacing: "0.2em",
                    color: "var(--green)",
                    marginBottom: "0.5rem",
                  }}
                >
                  Live Now
                </div>
                <h2 style={{ marginBottom: "0.5rem" }}>
                  Games in Progress
                </h2>
                <p style={{ color: "var(--white-muted)" }}>
                  Follow live scores from leagues around the world
                </p>
              </div>
              <div
                style={{
                  width: "60px",
                  height: "60px",
                  background: "var(--green)",
                  borderRadius: "50%",
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "center",
                  animation: "pulse 2s infinite",
                }}
              >
                <div
                  style={{
                    width: "20px",
                    height: "20px",
                    background: "var(--black)",
                    borderRadius: "50%",
                  }}
                />
              </div>
            </div>

            <div
              style={{
                display: "grid",
                gridTemplateColumns: "repeat(auto-fit, minmax(300px, 1fr))",
                gap: "1.5rem",
              }}
            >
              {liveGames.map((game) => (
                <div
                  key={game._id}
                  style={{
                    background: "var(--black)",
                    border: "1px solid var(--grey)",
                    padding: "1.5rem",
                    borderRadius: "8px",
                  }}
                >
                  <div
                    style={{
                      display: "flex",
                      justifyContent: "space-between",
                      alignItems: "center",
                      marginBottom: "1rem",
                    }}
                  >
                    <div
                      style={{
                        fontSize: "0.75rem",
                        color: "var(--white-muted)",
                        textTransform: "uppercase",
                        letterSpacing: "0.1em",
                      }}
                    >
                      {game.league?.name} • {game.league?.sportType}
                    </div>
                    <div
                      style={{
                        width: "8px",
                        height: "8px",
                        background: "var(--green)",
                        borderRadius: "50%",
                        animation: "pulse 2s infinite",
                      }}
                    />
                  </div>

                  <div
                    style={{
                      display: "flex",
                      alignItems: "center",
                      justifyContent: "space-between",
                      marginBottom: "1rem",
                    }}
                  >
                    <div style={{ flex: 1 }}>
                      <div style={{ fontWeight: 500, marginBottom: "0.25rem" }}>
                        {game.homeTeam?.name || "Home Team"}
                      </div>
                      <div
                        style={{
                          fontSize: "0.75rem",
                          color: "var(--white-muted)",
                        }}
                      >
                        HOME
                      </div>
                    </div>

                    <div
                      style={{
                        fontFamily: "'Bebas Neue', sans-serif",
                        fontSize: "2rem",
                        color: "var(--green)",
                        margin: "0 1rem",
                      }}
                    >
                      {game.scoreHome ?? 0}
                    </div>
                  </div>

                  <div
                    style={{
                      display: "flex",
                      alignItems: "center",
                      justifyContent: "space-between",
                    }}
                  >
                    <div style={{ flex: 1 }}>
                      <div style={{ fontWeight: 500, marginBottom: "0.25rem" }}>
                        {game.awayTeam?.name || "Away Team"}
                      </div>
                      <div
                        style={{
                          fontSize: "0.75rem",
                          color: "var(--white-muted)",
                        }}
                      >
                        AWAY
                      </div>
                    </div>

                    <div
                      style={{
                        fontFamily: "'Bebas Neue', sans-serif",
                        fontSize: "2rem",
                        color: "var(--green)",
                        margin: "0 1rem",
                      }}
                    >
                      {game.scoreAway ?? 0}
                    </div>
                  </div>

                  <div
                    style={{
                      marginTop: "1rem",
                      paddingTop: "1rem",
                      borderTop: "1px solid var(--grey)",
                      fontSize: "0.75rem",
                      color: "var(--white-muted)",
                      textAlign: "center",
                    }}
                  >
                    Live Score • Week {game.week}
                  </div>

                  {game.events && game.events.length > 0 && (
                    <div style={{ marginTop: "1rem", padding: "1rem", background: "var(--charcoal)", borderRadius: "6px" }}>
                      <div style={{ fontSize: "0.75rem", color: "var(--green)", textTransform: "uppercase", marginBottom: "0.5rem", letterSpacing: "0.05em" }}>Goal Events</div>
                      <div style={{ display: "flex", flexDirection: "column", gap: "0.5rem", maxHeight: "150px", overflowY: "auto" }}>
                        {game.events.map((event, idx) => (
                          <div key={idx} style={{ fontSize: "0.8rem", color: "var(--white)", display: "flex", justifyContent: "space-between", alignItems: "center" }}>
                            <span>
                              <strong style={{ color: "var(--white)" }}>{event.scorerName || "Own Goal"}</strong>
                              {event.assistName && <span style={{ color: "var(--white-muted)", fontSize: "0.75rem" }}> (Ast: {event.assistName})</span>}
                            </span>
                            <span style={{ color: "var(--green)", fontSize: "0.7rem", textTransform: "uppercase" }}>
                              {event.isHome ? "HOME" : "AWAY"}
                            </span>
                          </div>
                        ))}
                      </div>
                    </div>
                  )}
                </div>
              ))}
            </div>
          </Container>
        </section>
      )}

      {/* SPORTS SUPPORTED */}
      <section
        ref={sportsRef}
        style={{
          padding: "4rem 0",
          borderBottom: "1px solid var(--grey)",
          overflow: "hidden",
        }}
      >
        <Container>
          <div
            style={{
              display: "flex",
              alignItems: "center",
              justifyContent: "space-between",
              flexWrap: "wrap",
              gap: "2rem",
            }}
          >
            <div
              style={{
                fontSize: "0.75rem",
                textTransform: "uppercase",
                letterSpacing: "0.2em",
                color: "var(--white-muted)",
                opacity: sportsInView ? 1 : 0,
                transform: sportsInView ? "translateY(0)" : "translateY(20px)",
                transition: "all 0.6s ease",
              }}
            >
              Works for any sport
            </div>
            <div
              style={{
                display: "flex",
                gap: "3rem",
                alignItems: "center",
              }}
            >
              {["⚽ Soccer", "🏀 Basketball", "🏈 Football", "⚾ Baseball", "🏒 Hockey", "🎾 Tennis"].map(
                (sport, i) => (
                  <span
                    key={sport}
                    style={{
                      fontSize: "1rem",
                      color: "var(--white-dim)",
                      opacity: sportsInView ? 1 : 0,
                      transform: sportsInView ? "translateY(0)" : "translateY(20px)",
                      transition: `all 0.6s ease ${i * 0.1}s`,
                    }}
                  >
                    {sport}
                  </span>
                )
              )}
            </div>
          </div>
        </Container>
      </section>

      {/* HOW IT WORKS */}
      <section
        ref={howRef}
        style={{
          padding: "8rem 0",
          background: "var(--black)",
        }}
      >
        <Container>
          <div
            style={{
              display: "flex",
              justifyContent: "space-between",
              alignItems: "flex-start",
              marginBottom: "5rem",
            }}
          >
            <div>
              <div
                style={{
                  fontSize: "0.75rem",
                  textTransform: "uppercase",
                  letterSpacing: "0.2em",
                  color: "var(--white-muted)",
                  marginBottom: "0.5rem",
                  opacity: howInView ? 1 : 0,
                  transform: howInView ? "translateY(0)" : "translateY(20px)",
                  transition: "all 0.6s ease",
                }}
              >
                Simple process
              </div>
              <h2
                style={{
                  opacity: howInView ? 1 : 0,
                  transform: howInView ? "translateX(0)" : "translateX(-30px)",
                  transition: "all 0.6s ease 0.1s",
                }}
              >
                How It Works
              </h2>
            </div>
          </div>

          <div
            style={{
              display: "grid",
              gridTemplateColumns: "repeat(3, 1fr)",
              gap: "2rem",
              position: "relative",
            }}
          >
            {/* Connecting line */}
            <div
              style={{
                position: "absolute",
                top: "3rem",
                left: "15%",
                right: "15%",
                height: "2px",
                background: `linear-gradient(90deg, var(--green) 0%, var(--grey) 50%, var(--grey) 100%)`,
                opacity: howInView ? 0.3 : 0,
                transition: "opacity 0.8s ease 0.5s",
              }}
            />

            {[
              {
                step: "01",
                title: "Create Your League",
                desc: "Set up your league in minutes. Add divisions, configure seasons, and customize rules.",
              },
              {
                step: "02",
                title: "Add Teams & Players",
                desc: "Invite team managers, build rosters, and organize your entire league structure.",
              },
              {
                step: "03",
                title: "Manage Everything",
                desc: "Generate schedules, track stats, update standings, and keep everyone informed.",
              },
            ].map((item, i) => (
              <div
                key={i}
                style={{
                  textAlign: "center",
                  opacity: howInView ? 1 : 0,
                  transform: howInView ? "translateY(0)" : "translateY(40px)",
                  transition: `all 0.6s ease ${0.2 + i * 0.15}s`,
                }}
              >
                <div
                  style={{
                    width: "6rem",
                    height: "6rem",
                    margin: "0 auto 2rem",
                    background: "var(--charcoal)",
                    border: "2px solid var(--grey)",
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "center",
                    position: "relative",
                    transition: "all 0.3s ease",
                  }}
                  onMouseEnter={(e) => {
                    e.currentTarget.style.borderColor = "var(--green)";
                    e.currentTarget.style.transform = "scale(1.05)";
                  }}
                  onMouseLeave={(e) => {
                    e.currentTarget.style.borderColor = "var(--grey)";
                    e.currentTarget.style.transform = "scale(1)";
                  }}
                >
                  <span
                    style={{
                      fontFamily: "'Bebas Neue', sans-serif",
                      fontSize: "2rem",
                      color: "var(--green)",
                    }}
                  >
                    {item.step}
                  </span>
                </div>
                <h3 style={{ marginBottom: "1rem", fontSize: "1.25rem" }}>{item.title}</h3>
                <p style={{ fontSize: "0.9rem", lineHeight: 1.7, maxWidth: "280px", margin: "0 auto" }}>
                  {item.desc}
                </p>
              </div>
            ))}
          </div>
        </Container>
      </section>

      {/* FEATURES SECTION */}
      <section ref={featuresRef} style={{ background: "var(--charcoal)" }}>
        {/* Section header */}
        <div
          style={{
            borderBottom: "1px solid var(--grey)",
          }}
        >
          <Container
            style={{
              padding: "5rem 4rem 2.5rem",
              display: "flex",
              justifyContent: "space-between",
              alignItems: "flex-end",
            }}
          >
            <div>
              <div
                style={{
                  fontSize: "0.75rem",
                  textTransform: "uppercase",
                  letterSpacing: "0.2em",
                  color: "var(--white-muted)",
                  marginBottom: "0.5rem",
                  opacity: featuresInView ? 1 : 0,
                  transform: featuresInView ? "translateY(0)" : "translateY(20px)",
                  transition: "all 0.6s ease",
                }}
              >
                What we offer
              </div>
              <h2
                style={{
                  opacity: featuresInView ? 1 : 0,
                  transform: featuresInView ? "translateX(0)" : "translateX(-30px)",
                  transition: "all 0.6s ease 0.1s",
                }}
              >
                Features
              </h2>
            </div>
            <div
              style={{
                fontSize: "0.75rem",
                color: "var(--white-muted)",
                textTransform: "uppercase",
                letterSpacing: "0.1em",
                opacity: featuresInView ? 1 : 0,
                transition: "all 0.6s ease 0.2s",
              }}
            >
              06 Tools
            </div>
          </Container>
        </div>

        {/* Feature grid */}
        <Container style={{ padding: 0 }}>
          <div
            style={{
              display: "grid",
              gridTemplateColumns: "repeat(3, 1fr)",
            }}
          >
            {[
              {
                num: "01",
                title: "League Setup",
                desc: "Create leagues, divisions, and seasons in minutes",
              },
              {
                num: "02",
                title: "Auto Schedule",
                desc: "Generate balanced game schedules instantly",
              },
              {
                num: "03",
                title: "Live Standings",
                desc: "Real-time tables and rankings",
              },
              {
                num: "04",
                title: "Player Stats",
                desc: "Track performance, goals, assists, and more",
              },
              {
                num: "05",
                title: "Team Roster",
                desc: "Manage players, positions, and team info",
              },
              {
                num: "06",
                title: "Announcements",
                desc: "Keep everyone updated with league news",
              },
            ].map((feature, i) => (
              <FeatureCard
                key={i}
                feature={feature}
                index={i}
                isInView={featuresInView}
              />
            ))}
          </div>
        </Container>
      </section>

      {/* TESTIMONIAL / QUOTE SECTION */}
      <section
        style={{
          padding: "8rem 0",
          background: "var(--black)",
          borderTop: "1px solid var(--grey)",
          position: "relative",
          overflow: "hidden",
        }}
      >
        {/* Big quote mark */}
        <div
          style={{
            position: "absolute",
            top: "2rem",
            left: "10%",
            fontFamily: "'Bebas Neue', sans-serif",
            fontSize: "20rem",
            color: "var(--green)",
            opacity: 0.03,
            lineHeight: 1,
            pointerEvents: "none",
            userSelect: "none",
          }}
        >
          "
        </div>

        <Container
          style={{
            display: "flex",
            flexDirection: "column",
            alignItems: "center",
            textAlign: "center",
            position: "relative",
            zIndex: 1,
          }}
        >
          <p
            style={{
              fontSize: "1.75rem",
              fontWeight: 500,
              lineHeight: 1.7,
              maxWidth: "800px",
              color: "var(--white)",
              marginBottom: "3rem",
            }}
          >
            "LeagueHub transformed how we manage our youth soccer league. What used to take hours now takes minutes."
          </p>
          <div>
            <div style={{ fontWeight: 600, color: "var(--white)", marginBottom: "0.5rem" }}>
              Mike Thompson
            </div>
            <div style={{ fontSize: "0.875rem", color: "var(--white-muted)" }}>
              Director, Riverside Youth Soccer
            </div>
          </div>
        </Container>
      </section>

      {/* CTA SECTION */}
      <section
        ref={ctaRef}
        style={{
          background: "var(--charcoal)",
          position: "relative",
          overflow: "hidden",
        }}
      >
        {/* Background decoration */}
        <div
          style={{
            position: "absolute",
            right: "-10%",
            top: "50%",
            transform: "translateY(-50%)",
            fontFamily: "'Bebas Neue', sans-serif",
            fontSize: "25rem",
            color: "var(--green)",
            opacity: 0.03,
            lineHeight: 0.8,
            pointerEvents: "none",
            userSelect: "none",
          }}
        >
          GO
        </div>

        <Container
          style={{
            padding: "7rem 4rem",
            display: "flex",
            alignItems: "center",
            justifyContent: "space-between",
            position: "relative",
            zIndex: 1,
          }}
        >
          <div
            style={{
              opacity: ctaInView ? 1 : 0,
              transform: ctaInView ? "translateX(0)" : "translateX(-30px)",
              transition: "all 0.6s ease",
            }}
          >
            <h2>
              Ready to
              <br />
              <span style={{ color: "var(--green)" }}>Get Started?</span>
            </h2>
          </div>

          <div
            style={{
              display: "flex",
              alignItems: "center",
              gap: "3rem",
              opacity: ctaInView ? 1 : 0,
              transform: ctaInView ? "translateX(0)" : "translateX(30px)",
              transition: "all 0.6s ease 0.2s",
            }}
          >
            <p style={{ maxWidth: "300px", textAlign: "right" }}>
              Join hundreds of local leagues already using our platform
            </p>
            <button
              className="primary"
              style={{ padding: "1.25rem 2.5rem" }}
              onClick={() => navigate("/signup")}
            >
              Sign Up Free
            </button>
          </div>
        </Container>
      </section>

      {/* FOOTER */}
      <footer
        style={{
          borderTop: "1px solid var(--grey)",
          background: "var(--black)",
        }}
      >
        <Container
          style={{
            padding: "4rem 4rem",
          }}
        >
          <div
            style={{
              display: "flex",
              justifyContent: "space-between",
              alignItems: "flex-start",
              marginBottom: "3rem",
              flexWrap: "wrap",
              gap: "2rem",
            }}
          >
            {/* Logo & tagline */}
            <div>
              <div
                style={{
                  display: "flex",
                  alignItems: "center",
                  gap: "0.75rem",
                  marginBottom: "1rem",
                }}
              >
                <div
                  style={{
                    width: "8px",
                    height: "24px",
                    background: "var(--green)",
                  }}
                />
                <span
                  style={{
                    fontFamily: "'Bebas Neue', sans-serif",
                    fontSize: "1.5rem",
                    letterSpacing: "0.05em",
                  }}
                >
                  LEAGUEHUB
                </span>
              </div>
              <p style={{ fontSize: "0.875rem", maxWidth: "250px" }}>
                The all-in-one platform for managing local sports leagues.
              </p>
            </div>

            {/* Links */}
            <div style={{ display: "flex", gap: "4rem" }}>
              <div>
                <div
                  style={{
                    fontSize: "0.75rem",
                    textTransform: "uppercase",
                    letterSpacing: "0.1em",
                    color: "var(--white-muted)",
                    marginBottom: "1rem",
                  }}
                >
                  Product
                </div>
                <div style={{ display: "flex", flexDirection: "column", gap: "0.5rem" }}>
                  {["Features", "Pricing", "Leagues"].map((link) => (
                    <a
                      key={link}
                      href="#"
                      style={{
                        fontSize: "0.9rem",
                        color: "var(--white-dim)",
                        transition: "color 0.2s",
                      }}
                      onMouseEnter={(e) => (e.target.style.color = "var(--green)")}
                      onMouseLeave={(e) => (e.target.style.color = "var(--white-dim)")}
                    >
                      {link}
                    </a>
                  ))}
                </div>
              </div>

              <div>
                <div
                  style={{
                    fontSize: "0.75rem",
                    textTransform: "uppercase",
                    letterSpacing: "0.1em",
                    color: "var(--white-muted)",
                    marginBottom: "1rem",
                  }}
                >
                  Company
                </div>
                <div style={{ display: "flex", flexDirection: "column", gap: "0.5rem" }}>
                  {["About", "Contact", "Support"].map((link) => (
                    <a
                      key={link}
                      href="#"
                      style={{
                        fontSize: "0.9rem",
                        color: "var(--white-dim)",
                        transition: "color 0.2s",
                      }}
                      onMouseEnter={(e) => (e.target.style.color = "var(--green)")}
                      onMouseLeave={(e) => (e.target.style.color = "var(--white-dim)")}
                    >
                      {link}
                    </a>
                  ))}
                </div>
              </div>
            </div>
          </div>

          {/* Bottom bar */}
          <div
            style={{
              display: "flex",
              justifyContent: "space-between",
              alignItems: "center",
              paddingTop: "2rem",
              borderTop: "1px solid var(--grey)",
              fontSize: "0.75rem",
              textTransform: "uppercase",
              letterSpacing: "0.1em",
              color: "var(--white-muted)",
            }}
          >
            <span>© {new Date().getFullYear()} LeagueHub</span>
            <span>Built for Sports</span>
          </div>
        </Container>
      </footer>
    </div>
  );
};

export default LandingPage;
