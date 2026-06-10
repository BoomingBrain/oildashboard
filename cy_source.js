function CY() {
  var nu,
    wo,
    sf,
    uf,
    fl,
    or,
    So,
    Oo,
    Aa,
    Ea,
    ru,
    jo,
    au,
    pi,
    sr,
    Ao,
    vi,
    Cr,
    Eo,
    dl,
    iu,
    hl,
    ml,
    lu,
    fn,
    Xr,
    pl,
    gi,
    cf,
    No,
    _o,
    yi,
    vl,
    ou,
    ff,
    df,
    hf,
    To,
    mf,
    pf;
  const [e, t] = x.useState("morning"),
    [n, r] = x.useState("7D"),
    [l, s] = x.useState([]),
    [c, f] = x.useState({
      wtiPrice: 76.4,
      brentPrice: 80.2,
      wtiChangePercent: 0.79,
      brentChangePercent: 0.98,
      gasolinePrice: 2.1,
      heatingOilPrice: 2.45,
      ovxVolatilityIndex: 31.4,
      rollingCorrelation: 0.88,
      portfolioValue: 1e7,
      cashBalance: 1e7,
      initialCash: 1e7,
      maxDrawdown: 0,
      highWaterMark: 1e7,
      valueAtRisk99: 145e3,
    }),
    [d, h] = x.useState(76.4),
    [v, m] = x.useState(80.2),
    [b, S] = x.useState("flat"),
    [w, O] = x.useState("flat"),
    [A, E] = x.useState({ hormuz: 0, suez: 0, malacca: 0 }),
    [_, T] = x.useState(!1),
    [P, M] = x.useState(EY),
    [C, z] = x.useState("news_1"),
    [K, W] = x.useState(!1),
    [Z, Q] = x.useState("trump"),
    [q, ve] = x.useState([]),
    [ce, xe] = x.useState([]),
    [U, te] = x.useState(!1),
    [se, he] = x.useState(2),
    Se = async () => {
      te(!0);
      try {
        const D = await fetch("/api/oilprice-news");
        if (D.ok) {
          const B = await D.json();
          (ve(B), B.length > 0 && z(B[0].id));
        } else Ke("Failed to load live OilPrice.com news feed.", "alert");
      } catch (D) {
        (console.error(D),
          Ke("Failed to fetch news from OilPrice.com feed.", "alert"));
      } finally {
        te(!1);
      }
    },
    R = async () => {
      try {
        const D = await fetch("/api/policy-news");
        if (D.ok) {
          const B = await D.json();
          xe(B);
        }
      } catch (D) {
        console.error("Failed to fetch policy news:", D);
      }
    };
  x.useEffect(() => {
    (Se(), R());
  }, [c.wtiPrice, c.brentPrice, c.gasolinePrice, c.heatingOilPrice]);
  const [V, le] = x.useState(1),
    [fe, Ee] = x.useState(3),
    [Te, ze] = x.useState("WTI"),
    [J, oe] = x.useState(null),
    [de, ke] = x.useState(!0),
    [ie, Ut] = x.useState(NY),
    [qe, Ht] = x.useState(!0),
    [et, Tr] = x.useState(TY),
    [ri, Fs] = x.useState(!0),
    [ai, Gs] = x.useState(_Y),
    [ho, Rm] = x.useState([
      { contract: "M1", price: 0, type: "Loading" },
      { contract: "M2", price: 0, type: "Loading" },
      { contract: "M3", price: 0, type: "Loading" },
      { contract: "M4", price: 0, type: "Loading" },
    ]),
    [Be, zm] = x.useState(null),
    [qt, Wc] = x.useState(null),
    [ii, Ks] = x.useState(!0),
    [ol, Lm] = x.useState(AY),
    [Im, mo] = x.useState("v1"),
    [On, ba] = x.useState("ALL"),
    [sn, po] = x.useState(!0),
    [Ys, vo] = x.useState(!1),
    [xa, wa] = x.useState(!1),
    [li, Kr] = x.useState(!1),
    [Mr, Sa] = x.useState("tradingview"),
    [xt, Xc] = x.useState("WTI"),
    [Pr, oi] = x.useState("WTI"),
    [Fn, Vs] = x.useState("LONG"),
    [Oa, Zc] = x.useState(25e3),
    [Yr, Ws] = x.useState(10),
    [go, Xs] = x.useState(""),
    [lr, Dt] = x.useState(""),
    [kt, si] = x.useState(45e4),
    [Zs, lx] = x.useState(40),
    [Qc, Jc] = x.useState([]),
    [sl, ui] = x.useState([
      {
        id: "preseed_1",
        asset: "WTI",
        criteria: "ABOVE",
        targetPrice: 77.5,
        createdAt: "System Seeded",
        isActive: !0,
        isTriggered: !1,
      },
      {
        id: "preseed_2",
        asset: "Brent",
        criteria: "BELOW",
        targetPrice: 78.5,
        createdAt: "System Seeded",
        isActive: !0,
        isTriggered: !1,
      },
    ]),
    [ja, ci] = x.useState(!0),
    [fi, di] = x.useState(1.5),
    Rt = (D, B, ne) => {
      const ae = new Date().toLocaleTimeString([], {
          hour: "2-digit",
          minute: "2-digit",
          second: "2-digit",
        }),
        me = {
          id: "alert_" + Date.now() + "_" + Math.floor(Math.random() * 1e6),
          asset: D,
          criteria: B,
          targetPrice: ne,
          createdAt: ae,
          isActive: !0,
          isTriggered: !1,
        };
      (ui((pe) => [me, ...pe]),
        Ke(
          `Custom price monitor deployed: ${D} ${B.toLowerCase()} $${ne.toFixed(2)}`,
          "info",
        ));
    },
    ef = (D) => {
      ui((B) =>
        B.map((ne) => (ne.id === D ? { ...ne, isActive: !ne.isActive } : ne)),
      );
    },
    tf = (D) => {
      (ui((B) => B.filter((ne) => ne.id !== D)),
        Ke("Price monitor removed.", "info"));
    },
    Vr = (D, B) => {
      if (!ja) return;
      const ne = B !== void 0 ? Math.abs(B) : 0,
        ae = D.impactRating === "High",
        me =
          D.headline.length > 55 ? D.headline.slice(0, 55) + "..." : D.headline;
      if (ne >= fi || ae) {
        let pe = `🚨 NEWS SHOCK TRIGGERED: "${me}" has high volatility warning metrics.`;
        (ne > 0 &&
          (pe += ` Instant price drift shift: $${B == null ? void 0 : B.toFixed(2)}`),
          Ke(pe, "warning"));
      }
    },
    [un, Qs] = x.useState([]),
    [Js, eu] = x.useState([]),
    nf = x.useRef(null);
  (x.useEffect(() => {
    const D = MY();
    if ((s(D), D.length > 0)) {
      const B = D[D.length - 1];
      f((ne) => ({
        ...ne,
        wtiPrice: B.wti,
        brentPrice: B.brent,
        ovxVolatilityIndex: B.ovx,
      }));
    }
  }, []),
    x.useEffect(() => {
      (async () => {
        try {
          const B = await fetch("/api/spreads");
          if (B.ok) {
            const ne = await B.json();
            Gs(ne);
          }
        } catch (B) {
          console.error("Failed to fetch historical spreads:", B);
        }
      })();
    }, []),
    x.useEffect(() => {
      const D = async () => {
        try {
          const ne = await fetch("/api/market-prices");
          if (ne.ok) {
            const ae = await ne.json();
            (f((me) => ({
              ...me,
              wtiPrice: ae.wtiPrice,
              wtiChangePercent: ae.wtiChangePercent,
              brentPrice: ae.brentPrice,
              brentChangePercent: ae.brentChangePercent,
              gasolinePrice: ae.gasolinePrice,
              heatingOilPrice: ae.heatingOilPrice,
            })),
              S(ae.wtiChangePercent >= 0 ? "up" : "down"),
              O(ae.brentChangePercent >= 0 ? "up" : "down"));
          }
        } catch (ne) {
          console.error("Failed to fetch real market prices:", ne);
        }
      };
      D();
      const B = setInterval(D, 3e4);
      return () => clearInterval(B);
    }, []),
    x.useEffect(() => {
      (async () => {
        try {
          const B = await fetch("/api/eia-data");
          if (B.ok) {
            const ne = await B.json();
            ne && !ne.error ? (oe(ne), ke(!1)) : ke(!0);
          }
        } catch (B) {
          console.error("Failed to fetch EIA data:", B);
        }
      })();
    }, []),
    x.useEffect(() => {
      (async () => {
        try {
          const B = await fetch("/api/rigs-data");
          if (B.ok) {
            const ne = await B.json();
            ne && ne.data && (Ut(ne.data), Ht(!!ne.isSimulated));
          }
        } catch (B) {
          console.error("Failed to fetch rigs data:", B);
        }
      })();
    }, []),
    x.useEffect(() => {
      (async () => {
        try {
          const B = await fetch("/api/global-supply");
          if (B.ok) {
            const ne = await B.json();
            ne && ne.data && (Tr(ne.data), Fs(!!ne.isSimulated));
          }
        } catch (B) {
          console.error("Failed to fetch global supply data:", B);
        }
      })();
    }, []),
    x.useEffect(() => {
      (async () => {
        try {
          const B = await fetch("/api/cot-data");
          if (B.ok) {
            const ne = await B.json();
            zm(ne);
          }
        } catch (B) {
          console.error("Failed to fetch COT data:", B);
        }
      })();
    }, []),
    x.useEffect(() => {
      (async () => {
        try {
          const B = await fetch("/api/pmi-data");
          if (B.ok) {
            const ne = await B.json();
            Wc(ne);
          }
        } catch (B) {
          console.error("Failed to fetch PMI data:", B);
        }
      })();
    }, []),
    x.useEffect(() => {
      const D = async () => {
        try {
          const ne = await fetch("/api/forward-curve");
          if (ne.ok) {
            const ae = await ne.json();
            ae && ae.length > 0 && Rm(ae);
          }
        } catch (ne) {
          console.error("Failed to fetch forward curve data:", ne);
        }
      };
      D();
      const B = setInterval(D, 6e4);
      return () => clearInterval(B);
    }, []),
    x.useEffect(() => {
      c.wtiPrice <= 0 ||
        c.brentPrice <= 0 ||
        ui((D) => {
          let B = !1;
          const ne = D.map((ae) => {
            if (ae.isActive && !ae.isTriggered) {
              const me = ae.asset === "WTI" ? c.wtiPrice : c.brentPrice;
              let pe = !1;
              if (
                (((ae.criteria === "ABOVE" && me >= ae.targetPrice) ||
                  (ae.criteria === "BELOW" && me <= ae.targetPrice)) &&
                  (pe = !0),
                pe)
              ) {
                B = !0;
                const ge = new Date().toLocaleTimeString([], {
                  hour: "2-digit",
                  minute: "2-digit",
                  second: "2-digit",
                });
                return (
                  Ke(
                    `🔔 LIMIT TARGET GATED: [${ae.asset}] Spot is now $${me.toFixed(2)}, breaching your customized limit threshold of $${ae.targetPrice.toFixed(2)} (${ae.criteria}).`,
                    ae.criteria === "ABOVE" ? "success" : "alert",
                  ),
                  {
                    ...ae,
                    isTriggered: !0,
                    isActive: !1,
                    triggeredAt: ge,
                    triggeredPrice: me,
                  }
                );
              }
            }
            return ae;
          });
          return B ? ne : D;
        });
    }, [c.wtiPrice, c.brentPrice]));
  const Ke = (D, B = "info") => {
    const ne = new Date().toLocaleTimeString([], {
      hour: "2-digit",
      minute: "2-digit",
      second: "2-digit",
    });
    Jc((ae) => [
      {
        id: Date.now().toString() + "_" + Math.floor(Math.random() * 1e6),
        msg: D,
        type: B,
        time: ne,
      },
      ...ae.slice(0, 5),
    ]);
  };
  (x.useEffect(() => {
    e === "opec"
      ? (po(!0),
        vo(!0),
        wa(!1),
        r("Today"),
        Ks(!0),
        Ke(
          "OPEC Meeting Workspace Loaded. Maximizing geopolitical intelligence & futures curve.",
          "info",
        ))
      : e === "hurricane"
        ? (po(!1),
          vo(!1),
          wa(!0),
          r("7D"),
          Ks(!1),
          Ke(
            "Gulf Hurricane Workspace Loaded. Emphasizing logistics maps, refining crack margins, and rig changes.",
            "warning",
          ))
        : (po(!0),
          vo(!0),
          wa(!1),
          Kr(!1),
          r("7D"),
          Ke(
            "Morning Briefing Dashboard Loaded. Stabilizing core indexes & Cushing supply indicators.",
            "success",
          ));
  }, [e]),
    x.useEffect(() => {
      (s((D) => {
        if (D.length === 0) return D;
        const B = D[D.length - 1],
          ne = c.wtiPrice,
          ae = c.brentPrice,
          me = c.ovxPrice || 35;
        (h(B.wti),
          m(B.brent),
          ne > B.wti ? S("up") : ne < B.wti ? S("down") : S("flat"),
          ae > B.brent ? O("up") : ae < B.brent ? O("down") : O("flat"));
        const pe = D.map((zn) => zn.wti).concat(ne),
          ge = parseFloat(
            (pe.slice(-10).reduce((zn, ur) => zn + ur, 0) / 10).toFixed(2),
          ),
          Re = parseFloat(
            (pe.slice(-25).reduce((zn, ur) => zn + ur, 0) / 25).toFixed(2),
          ),
          ue = parseFloat((ge + 1.25).toFixed(2)),
          rt = parseFloat((ge - 1.25).toFixed(2)),
          dn = parseFloat((Math.sin(pe.length / 5) * 0.35).toFixed(2)),
          ut = parseFloat((Math.sin((pe.length - 1) / 5) * 0.3).toFixed(2)),
          Tt = parseFloat((48 + Math.sin(pe.length / 3) * 16).toFixed(2)),
          hn = B.timeIndex + 1,
          Zt = new Date().toLocaleTimeString([], {
            hour: "2-digit",
            minute: "2-digit",
            second: "2-digit",
          }),
          bi = B.wti,
          Zr = ne,
          Na = Math.max(bi, Zr),
          su = Math.min(bi, Zr),
          xi = B.brent,
          gl = ae,
          Mo = Math.max(xi, gl),
          yl = Math.min(xi, gl),
          Dr = B.gasoline || c.gasolinePrice,
          $e = c.gasolinePrice,
          wi = Math.max(Dr, $e),
          vf = Math.min(Dr, $e),
          Po = B.heatingOil || c.heatingOilPrice,
          bl = c.heatingOilPrice,
          gf = Math.max(Po, bl),
          Si = Math.min(Po, bl),
          $m = D.slice(1).concat({
            timestamp: Zt,
            timeIndex: hn,
            wti: ne,
            brent: ae,
            gasoline: parseFloat($e.toFixed(3)),
            heatingOil: parseFloat(bl.toFixed(3)),
            ovx: me,
            volume: Math.floor(4e4 + Math.random() * 2e4),
            open: bi,
            high: Na,
            low: su,
            close: Zr,
            brent_open: xi,
            brent_high: Mo,
            brent_low: yl,
            brent_close: gl,
            gasoline_open: Dr,
            gasoline_high: wi,
            gasoline_low: vf,
            gasoline_close: $e,
            heatingOil_open: Po,
            heatingOil_high: gf,
            heatingOil_low: Si,
            heatingOil_close: bl,
            sma50_wti: ge,
            sma200_wti: Re,
            upperBB_wti: ue,
            lowerBB_wti: rt,
            macd_wti: dn,
            signal_wti: ut,
            rsi_wti: Tt,
          });
        return (
          Qs((zn) => {
            const ur = [],
              Oi = [];
            for (const _e of zn) {
              const Mt = _e.symbol === "WTI" ? ne : ae,
                Ln = Mt - _e.entryPrice,
                _a = _e.side === "LONG" ? 1 : -1;
              Ln * _e.sizeBarrels * _a;
              let jn = !1,
                An = "Manual",
                mn = Mt;
              if (
                (_e.stopLoss !== void 0 &&
                  ((_e.side === "LONG" && Mt <= _e.stopLoss) ||
                    (_e.side === "SHORT" && Mt >= _e.stopLoss)) &&
                  ((jn = !0), (An = "Stop Loss"), (mn = _e.stopLoss)),
                _e.takeProfit !== void 0 &&
                  ((_e.side === "LONG" && Mt >= _e.takeProfit) ||
                    (_e.side === "SHORT" && Mt <= _e.takeProfit)) &&
                  ((jn = !0), (An = "Take Profit"), (mn = _e.takeProfit)),
                jn)
              ) {
                const xl = (mn - _e.entryPrice) * _e.sizeBarrels * _a;
                _e.marginUsed;
                const Gn = xl;
                ur.push({
                  id: _e.id,
                  symbol: _e.symbol,
                  side: _e.side,
                  entryPrice: _e.entryPrice,
                  exitPrice: mn,
                  sizeBarrels: _e.sizeBarrels,
                  leverage: _e.leverage,
                  realizedPl: Gn,
                  closeTime: new Date().toLocaleTimeString([], {
                    hour: "2-digit",
                    minute: "2-digit",
                    second: "2-digit",
                  }),
                  exitReason: An,
                });
              } else Oi.push({ ..._e, currentPrice: Mt });
            }
            return (
              ur.length > 0 &&
                (eu((_e) => [...ur, ..._e]),
                ur.forEach((_e) => {
                  const Mt = _e.realizedPl;
                  f((Ln) => {
                    const _a =
                        Ln.cashBalance +
                        (_e.sizeBarrels * _e.entryPrice) / _e.leverage +
                        Mt,
                      jn =
                        _a +
                        Oi.reduce((xl, Gn) => {
                          const yf = Gn.side === "LONG" ? 1 : -1,
                            bf =
                              (Gn.currentPrice - Gn.entryPrice) *
                              Gn.sizeBarrels *
                              yf;
                          return (
                            xl +
                            (Gn.sizeBarrels * Gn.entryPrice) / Gn.leverage +
                            bf
                          );
                        }, 0),
                      An = Math.max(Ln.highWaterMark, jn),
                      mn = ((An - jn) / An) * 100;
                    return (
                      Ke(
                        `Position LIQUIDATED via system ${_e.exitReason}: ${_e.symbol} ${_e.side} at $${_e.exitPrice}. P&L: $${Mt.toLocaleString(void 0, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`,
                        Mt >= 0 ? "success" : "alert",
                      ),
                      {
                        ...Ln,
                        cashBalance: _a,
                        portfolioValue: jn,
                        highWaterMark: An,
                        maxDrawdown: parseFloat(
                          Math.max(Ln.maxDrawdown, mn).toFixed(2),
                        ),
                      }
                    );
                  });
                })),
              Oi
            );
          }),
          f((zn) => {
            const ur = yo(),
              Oi = un.reduce((An, mn) => An + mn.marginUsed, 0),
              _e = zn.cashBalance + Oi + ur,
              Mt = Math.max(zn.highWaterMark, _e),
              Ln = ((Mt - _e) / Mt) * 100,
              _a = un.reduce(
                (An, mn) =>
                  An +
                  mn.sizeBarrels *
                    mn.entryPrice *
                    (mn.side === "LONG" ? 1 : -1),
                0,
              ),
              jn = Math.abs(_a) * (me / 100) * 0.05 + 145e3;
            return {
              ...zn,
              portfolioValue: _e,
              highWaterMark: Mt,
              maxDrawdown: parseFloat(Math.max(zn.maxDrawdown, Ln).toFixed(2)),
              valueAtRisk99: parseFloat(jn.toFixed(0)),
              ovxVolatilityIndex: me,
            };
          }),
          $m
        );
      }),
        Lm((D) =>
          D.map((B) => {
            if (B.status === "Anchored") return B;
            const ne = 0.5 + Math.random() * 0.5,
              ae = Math.min(100, B.progressPercent + ne);
            return {
              ...B,
              progressPercent: parseFloat(ae.toFixed(1)),
              status: ae >= 100 ? "Anchored" : B.status,
              eta: ae >= 100 ? "Arrived" : B.eta,
            };
          }),
        ));
    }, [c.wtiPrice, c.brentPrice, c.gasolinePrice, c.heatingOilPrice]));
  const yo = () => {
      let D = 0;
      return (
        un.forEach((B) => {
          const ne = B.symbol === "WTI" ? c.wtiPrice : c.brentPrice,
            ae = B.side === "LONG" ? 1 : -1;
          D += (ne - B.entryPrice) * B.sizeBarrels * ae;
        }),
        D
      );
    },
    kn = async (D) => {
      if (D.sentiment && nf.current === D.id) return;
      const B = (ne) =>
        ne.map((ae) => (ae.id === D.id ? { ...ae, isAnalyzing: !0 } : ae));
      (Z === "oilprice" ? ve(B) : M(B), (nf.current = D.id));
      try {
        const ne = await fetch("/api/analyze-news", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ headline: D.headline, category: D.category }),
        });
        if (!ne.ok) throw new Error("Analysis request failed");
        const ae = await ne.json(),
          me = (pe) =>
            pe.map((ge) =>
              ge.id === D.id
                ? {
                    ...ge,
                    isAnalyzing: !1,
                    sentiment: ae.sentiment,
                    confidence: ae.confidence,
                    explanation: ae.explanation,
                    recommendedTrade: ae.recommendedTrade,
                    impactTimeline: ae.impactTimeline,
                    targetStop: ae.targetStop,
                    finbertScore: ae.finbertScore,
                  }
                : ge,
            );
        (Z === "oilprice" ? ve(me) : M(me),
          Ke(
            `AI Insight Generated: OPEC/Geopolitical sentiment evaluated as ${ae.sentiment}.`,
            "success",
          ));
      } catch (ne) {
        console.error("Failed to analyze news via backend:", ne);
        const ae =
            D.headline.toLowerCase().includes("cut") ||
            D.headline.toLowerCase().includes("draw") ||
            D.headline.toLowerCase().includes("disruption") ||
            D.headline.toLowerCase().includes("leak") ||
            D.headline.toLowerCase().includes("strike") ||
            D.headline.toLowerCase().includes("attack"),
          me = (pe) =>
            pe.map((ge) =>
              ge.id === D.id
                ? {
                    ...ge,
                    isAnalyzing: !1,
                    sentiment: ae ? "Bullish" : "Bearish",
                    confidence: 84,
                    explanation: ae
                      ? "Strategic assessment: This news triggers immediate physical supply constraints. Strong buying momentum expected to push nearby WTI/Brent delivery prices up due to tight inventories."
                      : "Strategic assessment: Standard inventory or regulatory signals indicate a build in supply or refining margin slowdown, driving near-month pricing down.",
                    recommendedTrade: ae ? "Long" : "Short",
                    targetStop: ae
                      ? { target: 2.8, stop: -1 }
                      : { target: -2.1, stop: 0.85 },
                    finbertScore: ae ? 0.742 : -0.628,
                    impactTimeline: ae
                      ? [
                          {
                            time: "1 Hour",
                            priceDelta: 1.1,
                            description:
                              "Instant speculative algorithms bid prompt Brent.",
                          },
                          {
                            time: "24 Hours",
                            priceDelta: 1.95,
                            description:
                              "Midland vs. WTI differentials widen out.",
                          },
                          {
                            time: "3 Days",
                            priceDelta: 2.6,
                            description:
                              "Refinery crude margins absorb physical premium.",
                          },
                          {
                            time: "1 Week",
                            priceDelta: 2.1,
                            description: "Consolidated trading limits set in.",
                          },
                          {
                            time: "3 Weeks",
                            priceDelta: 0.9,
                            description:
                              "Alternative supplies ease bottlenecks.",
                          },
                        ]
                      : [
                          {
                            time: "1 Hour",
                            priceDelta: -0.8,
                            description:
                              "Speculators sell nearby contract tiers.",
                          },
                          {
                            time: "24 Hours",
                            priceDelta: -1.4,
                            description:
                              "Physical dealers discount spot deliveries.",
                          },
                          {
                            time: "3 Days",
                            priceDelta: -1.95,
                            description: "Refineries defer purchase requests.",
                          },
                          {
                            time: "1 Week",
                            priceDelta: -1.1,
                            description:
                              "Consolidates as lower price triggers buying.",
                          },
                          {
                            time: "3 Weeks",
                            priceDelta: -0.4,
                            description:
                              "Utilization adjustments help rebalance.",
                          },
                        ],
                  }
                : ge,
            );
        (Z === "oilprice" ? ve(me) : M(me),
          Ke("AI Insight generated (Local Sandbox Buffer).", "info"));
      }
    },
    Rn = async () => {
      (W(!0),
        Ke(
          "Contacting broker intelligence desk for breaking news feeds...",
          "info",
        ));
      let D = "stable";
      un.length > 0 && (D = un[0].side === "LONG" ? "bullish" : "bearish");
      try {
        const B = await fetch("/api/generate-news-alert", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ currentTrend: D }),
        });
        if (!B.ok) throw new Error("Generator offline");
        const ne = await B.json(),
          ae = {
            id: `gen_${Date.now()}_${Math.floor(Math.random() * 1e6)}`,
            time: "Just Now",
            headline: ne.headline,
            category: ne.category || "Geopolitical",
            source: ne.source || "Reuters",
            impactRating: ne.impactRating || "High",
            finbertScore: ne.finbertScore,
          };
        (Q("trump"), M((ge) => [ae, ...ge]), z(ae.id), W(!1));
        const me = ae.headline.toLowerCase();
        let pe = 0;
        (me.includes("cut") ||
        me.includes("draw") ||
        me.includes("strike") ||
        me.includes("disruption") ||
        me.includes("leak") ||
        me.includes("attack")
          ? ((pe = 2.4 + Math.random() * 1.5),
            Ke(
              `⚠️ SEVERE BREAKING: ${ae.headline} (SQUEEZE DETECTED! Price jumped +$${pe.toFixed(2)})`,
              "warning",
            ))
          : ((pe = -(1.8 + Math.random() * 1.2)),
            Ke(
              `⚠️ SEVERE BREAKING: ${ae.headline} (LIQUIDATION DETECTED! Price dropped $${pe.toFixed(2)})`,
              "alert",
            )),
          s((ge) =>
            ge.length === 0
              ? ge
              : ge.map((Re, ue) =>
                  ue === ge.length - 1
                    ? {
                        ...Re,
                        wti: parseFloat((Re.wti + pe).toFixed(2)),
                        brent: parseFloat((Re.brent + pe * 0.9).toFixed(2)),
                        ovx: parseFloat(Math.min(80, Re.ovx + 8).toFixed(2)),
                      }
                    : Re,
                ),
          ),
          kn(ae),
          Vr(ae, pe));
      } catch (B) {
        console.warn("Using offline generic emergency generator:", B);
        const ne = {
          id: `gen_fall_${Date.now()}_${Math.floor(Math.random() * 1e6)}`,
          time: "Just Now",
          headline:
            "URGENT: Major Pipeline shutdown reported at Cushing, OK outbound pipeline routing terminals due to sudden pressure leak.",
          category: "Midstream",
          source: "Emergency Network",
          impactRating: "High",
          finbertScore: 0.812,
        };
        (Q("trump"), M((me) => [ne, ...me]), z(ne.id), W(!1));
        const ae = 2.85;
        (s((me) =>
          me.length === 0
            ? me
            : me.map((pe, ge) =>
                ge === me.length - 1
                  ? {
                      ...pe,
                      wti: parseFloat((pe.wti + ae).toFixed(2)),
                      brent: parseFloat((pe.brent + ae * 0.9).toFixed(2)),
                      ovx: parseFloat(Math.min(80, pe.ovx + 10).toFixed(2)),
                    }
                  : pe,
              ),
        ),
          Ke(
            `⚠️ SEVERE CRUDE SUPPLY DISRUPTION: Cushing outlet offline! (Benchmark WTI spikes +$${ae})`,
            "warning",
          ),
          kn(ne),
          Vr(ne, ae));
      }
    },
    rf = (D) => {
      D.preventDefault();
      const B = Pr === "WTI" ? c.wtiPrice : c.brentPrice,
        ne = (Oa * B) / Yr;
      if (ne > c.cashBalance) {
        Ke(
          `Trade Rejected: Insufficient free margin balance. Needed $${ne.toLocaleString()}, Cash $${c.cashBalance.toLocaleString()}`,
          "alert",
        );
        return;
      }
      const ae = go ? parseFloat(go) : void 0,
        me = lr ? parseFloat(lr) : void 0;
      if (ae !== void 0) {
        if (Fn === "LONG" && ae >= B) {
          Ke(
            "Trade Rejected: Long Stop-Loss must be below entry price.",
            "alert",
          );
          return;
        }
        if (Fn === "SHORT" && ae <= B) {
          Ke(
            "Trade Rejected: Short Stop-Loss must be above entry price.",
            "alert",
          );
          return;
        }
      }
      if (me !== void 0) {
        if (Fn === "LONG" && me <= B) {
          Ke(
            "Trade Rejected: Long Take Profit must be above entry price.",
            "alert",
          );
          return;
        }
        if (Fn === "SHORT" && me >= B) {
          Ke(
            "Trade Rejected: Short Take Profit must be below entry price.",
            "alert",
          );
          return;
        }
      }
      const pe = {
        id: `pos_${Date.now()}_${Math.floor(Math.random() * 1e6)}`,
        symbol: Pr,
        side: Fn,
        entryPrice: B,
        currentPrice: B,
        sizeBarrels: Oa,
        leverage: Yr,
        marginUsed: ne,
        stopLoss: ae,
        takeProfit: me,
        openTime: new Date().toLocaleTimeString([], {
          hour: "2-digit",
          minute: "2-digit",
          second: "2-digit",
        }),
      };
      (Qs((ge) => [pe, ...ge]),
        f((ge) => ({ ...ge, cashBalance: ge.cashBalance - ne })),
        Ke(
          `Order Executed: ${Fn} ${Oa.toLocaleString()} bbl ${Pr} @ $${B} with ${Yr}x leverage.`,
          "success",
        ),
        Xs(""),
        Dt(""));
    },
    Bm = (D) => {
      const B = un.find((ge) => ge.id === D);
      if (!B) return;
      const ne = B.symbol === "WTI" ? c.wtiPrice : c.brentPrice,
        ae = ne - B.entryPrice,
        me = B.side === "LONG" ? 1 : -1,
        pe = ae * B.sizeBarrels * me;
      (f((ge) => {
        const Re = B.marginUsed + pe,
          ue = ge.cashBalance + Re,
          rt = un.filter((hn) => hn.id !== D),
          dn = rt.reduce((hn, Zt) => {
            const Zr =
                (Zt.symbol === "WTI" ? c.wtiPrice : c.brentPrice) -
                Zt.entryPrice,
              Na = Zt.side === "LONG" ? 1 : -1;
            return hn + Zr * Zt.sizeBarrels * Na;
          }, 0),
          ut = rt.reduce((hn, Zt) => hn + Zt.marginUsed, 0),
          Tt = ue + ut + dn;
        return { ...ge, cashBalance: ue, portfolioValue: Tt };
      }),
        Qs((ge) => ge.filter((Re) => Re.id !== D)),
        eu((ge) => [
          {
            id: B.id,
            symbol: B.symbol,
            side: B.side,
            entryPrice: B.entryPrice,
            exitPrice: ne,
            sizeBarrels: B.sizeBarrels,
            leverage: B.leverage,
            realizedPl: pe,
            closeTime: new Date().toLocaleTimeString([], {
              hour: "2-digit",
              minute: "2-digit",
              second: "2-digit",
            }),
            exitReason: "Manual",
          },
          ...ge,
        ]),
        Ke(
          `Manual Close: Liquidated ${B.symbol} ${B.side} at $${ne}. Realized P&L: $${pe.toLocaleString(void 0, { minimumFractionDigits: 2 })}`,
          pe >= 0 ? "success" : "alert",
        ));
    };
  (x.useEffect(() => {
    const D =
      Z === "oilprice" ? q.find((B) => B.id === C) : P.find((B) => B.id === C);
    D && !D.sentiment && !D.isAnalyzing && kn(D);
  }, [C, Z, q]),
    ol.filter((D) => (On === "ALL" ? !0 : D.type === On)),
    ol.find((D) => D.id === Im) || ol[0]);
  const ul = Z === "oilprice" ? q : P,
    Ye =
      (Z === "oilprice"
        ? q.find((D) => D.id === C) || q[0]
        : P.find((D) => D.id === C) || ul[0] || P[0]) || P[0],
    cl = (D) => {
      (Q(D), D === "oilprice" ? Se() : P.length > 0 && z(P[0].id));
    },
    Ot = ie.length > 0 ? ie[ie.length - 1] : null,
    cn = c.valueAtRisk99 > kt,
    bo = c.ovxVolatilityIndex > Zs,
    af = l.map((D) => D.wti),
    tu = l.map((D) => D.brent),
    hi = l.map((D) => D.gasoline ?? D.brent * 0.032 + 0.08),
    lf = l.map((D) => D.heatingOil ?? D.wti * 0.03 + 0.04),
    of = l.map((D) => D.ovx),
    Wr = ["WTI", "Brent", "Gasoline", "Heating Oil", "OVX Vol"],
    xo = [af, tu, hi, lf, of],
    mi = [];
  for (let D = 0; D < xo.length; D++) {
    mi[D] = [];
    for (let B = 0; B < xo.length; B++)
      D === B
        ? (mi[D][B] = 1)
        : l.length === 0
          ? (mi[D][B] = 0)
          : (mi[D][B] = PY(xo[D], xo[B]));
  }
  return y.jsxs("div", {
    className: `min-h-screen bg-[#0c1015] text-slate-100 flex flex-col font-sans relative select-none antialiased overflow-x-hidden ${cn ? "border-2 border-red-500/80 animate-pulse" : bo ? "border-2 border-amber-500/80" : ""}`,
    children: [
      y.jsxs("div", {
        className: "fixed inset-0 pointer-events-none z-0",
        children: [
          y.jsx("div", {
            className:
              "absolute top-[-10%] left-[-10%] w-[40%] h-[40%] bg-indigo-900/20 rounded-full blur-[120px]",
          }),
          y.jsx("div", {
            className:
              "absolute bottom-[-5%] right-[-5%] w-[30%] h-[30%] bg-emerald-900/20 rounded-full blur-[100px]",
          }),
        ],
      }),
      y.jsxs("header", {
        className:
          "relative z-50 sticky top-0 bg-white/5 backdrop-blur-md border-b border-white/10 px-4 py-2.5 flex flex-wrap items-center justify-between gap-4",
        children: [
          y.jsxs("div", {
            className: "flex items-center gap-3 relative z-10",
            children: [
              y.jsx("div", {
                className:
                  "p-1.5 bg-indigo-500/20 backdrop-blur-sm border border-indigo-500/30 rounded-lg shadow-lg text-indigo-300",
                children: y.jsx(ls, {
                  className: "w-5 h-5 animate-pulse",
                  id: "logo_icon",
                }),
              }),
              y.jsxs("div", {
                children: [
                  y.jsxs("h1", {
                    className:
                      "text-sm font-bold tracking-wide uppercase text-slate-100 flex items-center gap-2",
                    children: [
                      "LUMINA",
                      y.jsx("span", {
                        className: "text-indigo-400 font-mono font-bold",
                        children: "TRADE",
                      }),
                      " ",
                      y.jsx("span", {
                        className:
                          "text-[10px] text-emerald-400 bg-emerald-500/10 border border-emerald-500/20 px-1.5 py-0.2 rounded font-mono font-normal tracking-wide animate-pulse",
                        children: "• LIVE",
                      }),
                    ],
                  }),
                  y.jsx("p", {
                    className: "text-[10px] text-slate-400 font-mono",
                    children: "PETROFLOW GATEWAY · GLOBAL FORECAST ENGINE",
                  }),
                ],
              }),
            ],
          }),
          y.jsxs("div", {
            className:
              "flex items-center gap-6 overflow-x-auto py-1 scrollbar-none max-w-full md:max-w-xl lg:max-w-3xl xl:max-w-5xl relative z-10",
            children: [
              y.jsxs("div", {
                className:
                  "flex items-center gap-2 bg-white/5 backdrop-blur-md px-3 py-1 rounded-xl border border-white/10 font-mono",
                children: [
                  y.jsx("span", {
                    className: "text-xs font-semibold text-slate-300",
                    children: "WTI Contract (M1)",
                  }),
                  y.jsxs("span", {
                    className: `text-xs font-bold font-numeric transition-colors duration-300 ${b === "up" ? "text-emerald-400" : b === "down" ? "text-red-400" : "text-amber-300"}`,
                    children: ["$", c.wtiPrice.toFixed(2)],
                  }),
                  y.jsxs("span", {
                    className: `text-[10px] font-semibold flex items-center ${c.wtiChangePercent >= 0 ? "text-emerald-400" : "text-red-400"}`,
                    children: [
                      c.wtiChangePercent >= 0
                        ? y.jsx(Yd, { className: "w-2.5 h-2.5 mr-0.5" })
                        : y.jsx(Kd, { className: "w-2.5 h-2.5 mr-0.5" }),
                      c.wtiChangePercent >= 0 ? "+" : "",
                      c.wtiChangePercent,
                      "%",
                    ],
                  }),
                ],
              }),
              y.jsxs("div", {
                className:
                  "flex items-center gap-2 bg-white/5 backdrop-blur-md px-3 py-1 rounded-xl border border-white/10 font-mono",
                children: [
                  y.jsx("span", {
                    className: "text-xs font-semibold text-slate-300",
                    children: "BRENT (M1)",
                  }),
                  y.jsxs("span", {
                    className: `text-xs font-bold font-numeric transition-colors duration-300 ${w === "up" ? "text-emerald-400" : w === "down" ? "text-red-400" : "text-amber-300"}`,
                    children: ["$", c.brentPrice.toFixed(2)],
                  }),
                  y.jsxs("span", {
                    className: `text-[10px] font-semibold flex items-center ${c.brentChangePercent >= 0 ? "text-emerald-400" : "text-red-400"}`,
                    children: [
                      c.brentChangePercent >= 0
                        ? y.jsx(Yd, { className: "w-2.5 h-2.5 mr-0.5" })
                        : y.jsx(Kd, { className: "w-2.5 h-2.5 mr-0.5" }),
                      c.brentChangePercent >= 0 ? "+" : "",
                      c.brentChangePercent,
                      "%",
                    ],
                  }),
                ],
              }),
              y.jsxs("div", {
                className:
                  "flex items-center gap-1.5 bg-white/5 backdrop-blur-md px-3 py-1 rounded-xl border border-white/10 font-mono text-[11px]",
                children: [
                  y.jsx("span", {
                    className: "text-slate-400",
                    children: "CBOE OVX:",
                  }),
                  y.jsxs("span", {
                    className: `font-bold ${bo ? "text-amber-400 animate-pulse font-extrabold" : "text-slate-200"}`,
                    children: [c.ovxVolatilityIndex, "%"],
                  }),
                ],
              }),
              y.jsxs("div", {
                className:
                  "flex items-center gap-1.5 bg-white/5 backdrop-blur-md px-3 py-1 rounded-xl border border-white/10 font-mono text-[11px]",
                children: [
                  y.jsx("span", {
                    className: "text-slate-400",
                    children: "EIA STOCK INVENTORY:",
                  }),
                  y.jsx("span", {
                    className: "font-bold text-red-400",
                    children: "-3.4M bbl",
                  }),
                  y.jsx("span", {
                    className: "text-[9px] text-slate-500",
                    children: "Cushing draws",
                  }),
                ],
              }),
              y.jsxs("div", {
                className:
                  "flex items-center gap-1.5 bg-white/5 backdrop-blur-md px-3 py-1 rounded-xl border border-white/10 font-mono text-[11px]",
                children: [
                  y.jsx("span", {
                    className: "text-slate-400",
                    children: "NET SENTIMENT:",
                  }),
                  y.jsx("span", {
                    className: "font-bold text-emerald-400",
                    children: "82% BULLISH",
                  }),
                ],
              }),
            ],
          }),
          y.jsxs("div", {
            className: "flex items-center gap-2 relative z-10",
            children: [
              y.jsxs("div", {
                className:
                  "bg-white/5 border border-white/10 rounded-xl p-0.5 flex gap-1 backdrop-blur-md",
                children: [
                  y.jsx("button", {
                    onClick: () => {
                      (r("Today"),
                        Ke("Global filter updated: Intraday 24H", "info"));
                    },
                    className: `text-[10px] font-semibold px-2 py-1 rounded-lg transition ${n === "Today" ? "bg-white/10 text-slate-100 border border-white/10" : "text-slate-450 hover:text-slate-200"}`,
                    children: "Today",
                  }),
                  y.jsx("button", {
                    onClick: () => {
                      (r("7D"),
                        Ke("Global filter updated: Historic 7D", "info"));
                    },
                    className: `text-[10px] font-semibold px-2 py-1 rounded-lg transition ${n === "7D" ? "bg-white/10 text-slate-100 border border-white/10" : "text-slate-450 hover:text-slate-200"}`,
                    children: "7 Days",
                  }),
                  y.jsx("button", {
                    onClick: () => r("Custom"),
                    className: `text-[10px] font-semibold px-2 py-1 rounded-lg transition ${n === "Custom" ? "bg-white/10 text-slate-100 border border-white/10" : "text-slate-450 hover:text-slate-200"}`,
                    children: "Custom",
                  }),
                ],
              }),
              y.jsxs("div", {
                className:
                  "flex items-center gap-1 bg-white/5 border border-white/10 rounded-xl px-2.5 py-1 backdrop-blur-md",
                children: [
                  y.jsx(BE, { className: "w-3.5 h-3.5 text-indigo-400" }),
                  y.jsx("select", {
                    value: e,
                    onChange: (D) => t(D.target.value),
                    className:
                      "bg-transparent text-xs text-slate-200 border-none focus:outline-none cursor-pointer pr-1",
                    children: y.jsxs("optgroup", {
                      label: "Select Workspace Layout",
                      className: "bg-[#0c1015] text-slate-200",
                      children: [
                        y.jsx("option", {
                          value: "morning",
                          className: "bg-[#0c1015]",
                          children: "Morning Briefing",
                        }),
                        y.jsx("option", {
                          value: "opec",
                          className: "bg-[#0c1015]",
                          children: "OPEC Session View",
                        }),
                        y.jsx("option", {
                          value: "hurricane",
                          className: "bg-[#0c1015]",
                          children: "Supply Vulnerability",
                        }),
                      ],
                    }),
                  }),
                ],
              }),
            ],
          }),
        ],
      }),
      cn &&
        y.jsxs("div", {
          className:
            "bg-red-500 text-slate-950 text-[11px] font-bold py-1 px-4 text-center tracking-wider animate-pulse uppercase flex items-center justify-center gap-2 relative z-20",
          children: [
            y.jsx(kS, { className: "w-4 h-4" }),
            "ALERT VALUE-AT-RISK EXCEEDS PORTFOLIO Desk THRESHOLD ($",
            c.valueAtRisk99.toLocaleString(),
            " > $",
            kt.toLocaleString(),
            ") - CLOSE POSITIONS OR LOWER LEVERAGE SIZES IMMEDIATELY",
          ],
        }),
      y.jsxs("main", {
        className:
          "flex-1 p-4 grid grid-cols-1 xl:grid-cols-12 gap-4 relative z-10",
        children: [
          y.jsxs("section", {
            className: "xl:col-span-3 flex flex-col gap-4",
            children: [
              y.jsxs("div", {
                className:
                  "bg-white/5 backdrop-blur-md border border-white/10 rounded-2xl p-4 shadow-xl",
                children: [
                  y.jsxs("h3", {
                    className:
                      "text-xs font-semibold tracking-wider text-slate-400 uppercase flex items-center justify-between gap-2 mb-3",
                    children: [
                      y.jsxs("span", {
                        className: "flex items-center gap-1.5",
                        children: [
                          y.jsx(Bv, { className: "w-4 h-4 text-indigo-400" }),
                          " Oil Spreads & Margins",
                        ],
                      }),
                      y.jsx("span", {
                        className:
                          "text-[9px] bg-indigo-500/15 text-indigo-400 border border-indigo-500/30 px-1.5 py-0.5 rounded font-mono uppercase",
                        children: "Real-Time",
                      }),
                    ],
                  }),
                  y.jsxs("div", {
                    className: "grid grid-cols-2 gap-3 mt-2",
                    children: [
                      y.jsxs("div", {
                        className:
                          "bg-white/5 border border-white/10 rounded-lg p-3 text-center",
                        children: [
                          y.jsx("div", {
                            className:
                              "text-[10px] text-slate-400 font-mono uppercase tracking-wider mb-1",
                            children: "Brent-WTI",
                          }),
                          y.jsxs("div", {
                            className:
                              "text-sm font-bold text-sky-400 font-numeric",
                            children: [
                              "$",
                              (c.brentPrice - c.wtiPrice).toFixed(2),
                              "/bbl",
                            ],
                          }),
                        ],
                      }),
                      y.jsxs("div", {
                        className:
                          "bg-white/5 border border-white/10 rounded-lg p-3 text-center",
                        children: [
                          y.jsx("div", {
                            className:
                              "text-[10px] text-slate-400 font-mono uppercase tracking-wider mb-1",
                            children: "Gasoline Crack",
                          }),
                          y.jsxs("div", {
                            className:
                              "text-sm font-bold text-emerald-400 font-numeric",
                            children: [
                              "$",
                              (c.gasolinePrice * 42 - c.wtiPrice).toFixed(2),
                              "/bbl",
                            ],
                          }),
                        ],
                      }),
                      y.jsxs("div", {
                        className:
                          "bg-white/5 border border-white/10 rounded-lg p-3 text-center",
                        children: [
                          y.jsx("div", {
                            className:
                              "text-[10px] text-slate-400 font-mono uppercase tracking-wider mb-1",
                            children: "Heating Oil Crack",
                          }),
                          y.jsxs("div", {
                            className:
                              "text-sm font-bold text-amber-400 font-numeric",
                            children: [
                              "$",
                              (c.heatingOilPrice * 42 - c.wtiPrice).toFixed(2),
                              "/bbl",
                            ],
                          }),
                        ],
                      }),
                      y.jsxs("div", {
                        className:
                          "bg-white/5 border border-white/10 rounded-lg p-3 text-center",
                        children: [
                          y.jsx("div", {
                            className:
                              "text-[10px] text-slate-400 font-mono uppercase tracking-wider mb-1",
                            children: "3-2-1 Crack",
                          }),
                          y.jsxs("div", {
                            className:
                              "text-sm font-bold text-purple-400 font-numeric",
                            children: [
                              "$",
                              (
                                (2 * (c.gasolinePrice * 42) +
                                  c.heatingOilPrice * 42 -
                                  3 * c.wtiPrice) /
                                3
                              ).toFixed(2),
                              "/bbl",
                            ],
                          }),
                        ],
                      }),
                      y.jsxs("div", {
                        className:
                          "bg-white/5 border border-white/10 rounded-lg p-3 text-center",
                        children: [
                          y.jsx("div", {
                            className:
                              "text-[10px] text-slate-400 font-mono uppercase tracking-wider mb-1",
                            children: "Gas-HO Spread",
                          }),
                          y.jsxs("div", {
                            className:
                              "text-sm font-bold text-indigo-400 font-numeric",
                            children: [
                              "$",
                              (
                                (c.gasolinePrice - c.heatingOilPrice) *
                                42
                              ).toFixed(2),
                              "/bbl",
                            ],
                          }),
                        ],
                      }),
                      y.jsxs("div", {
                        className:
                          "bg-white/5 border border-white/10 rounded-lg p-3 text-center",
                        children: [
                          y.jsx("div", {
                            className:
                              "text-[10px] text-slate-400 font-mono uppercase tracking-wider mb-1",
                            children: "WTI-WCS Heavy",
                          }),
                          y.jsx("div", {
                            className:
                              "text-sm font-bold text-rose-400 font-numeric",
                            children: "-$14.50/bbl",
                          }),
                        ],
                      }),
                    ],
                  }),
                  y.jsxs("div", {
                    className: "mt-4 border-t border-white/5 pt-3",
                    children: [
                      y.jsxs("span", {
                        className:
                          "text-[10px] text-slate-400 font-mono uppercase tracking-wider block mb-2 font-semibold flex items-center gap-1",
                        children: [
                          y.jsx(ls, {
                            className: "w-3.5 h-3.5 text-emerald-400",
                          }),
                          " Pearson Correlation Matrix",
                        ],
                      }),
                      y.jsxs("div", {
                        className:
                          "grid grid-cols-6 gap-1 text-center font-mono",
                        children: [
                          y.jsx("div", {
                            className:
                              "text-[8px] text-slate-500 font-sans flex items-center justify-center",
                            children: "Asset",
                          }),
                          Wr.map((D) =>
                            y.jsx(
                              "div",
                              {
                                className:
                                  "text-[8px] text-slate-400 font-bold bg-white/5 py-0.5 rounded uppercase font-mono",
                                children:
                                  D === "Heating Oil"
                                    ? "HO"
                                    : D === "Gasoline"
                                      ? "GAS"
                                      : D === "OVX Vol"
                                        ? "OVX"
                                        : D.slice(0, 3),
                              },
                              D,
                            ),
                          ),
                          Wr.map((D, B) => {
                            const ne =
                              D === "Heating Oil"
                                ? "HO"
                                : D === "Gasoline"
                                  ? "GAS"
                                  : D === "OVX Vol"
                                    ? "OVX"
                                    : D.slice(0, 3);
                            return y.jsxs(
                              Sg.Fragment,
                              {
                                children: [
                                  y.jsx("div", {
                                    className:
                                      "text-[8px] text-slate-400 font-bold bg-white/5 py-1 rounded flex items-center justify-center uppercase font-mono",
                                    children: ne,
                                  }),
                                  Wr.map((ae, me) => {
                                    var ue;
                                    const pe =
                                      ((ue = mi[B]) == null
                                        ? void 0
                                        : ue[me]) ?? 0;
                                    let ge = "bg-white/5",
                                      Re = "text-slate-400";
                                    return (
                                      pe > 0.8
                                        ? ((ge =
                                            "bg-emerald-500/25 border border-emerald-500/20"),
                                          (Re =
                                            "text-emerald-300 font-extrabold"))
                                        : pe > 0.4
                                          ? ((ge =
                                              "bg-emerald-500/10 border border-emerald-500/10"),
                                            (Re = "text-emerald-250 font-bold"))
                                          : pe < -0.4
                                            ? ((ge =
                                                "bg-rose-500/10 border border-rose-500/10"),
                                              (Re = "text-rose-300 font-bold"))
                                            : pe < -0.8
                                              ? ((ge =
                                                  "bg-rose-500/25 border border-rose-500/20"),
                                                (Re =
                                                  "text-rose-400 font-extrabold"))
                                              : ((ge =
                                                  "bg-slate-905 border border-white/5"),
                                                (Re = "text-slate-300")),
                                      y.jsx(
                                        "div",
                                        {
                                          className: `text-[9px] py-1 rounded flex flex-col items-center justify-center transition-all duration-300 cursor-help ${ge} ${Re}`,
                                          title: `${D} vs ${ae}: Correlation score: ${pe.toFixed(2)}`,
                                          children:
                                            pe >= 0
                                              ? `+${pe.toFixed(2)}`
                                              : pe.toFixed(2),
                                        },
                                        ae,
                                      )
                                    );
                                  }),
                                ],
                              },
                              D,
                            );
                          }),
                        ],
                      }),
                      y.jsxs("div", {
                        className:
                          "flex justify-between items-center text-[8px] text-slate-500 font-mono mt-2",
                        children: [
                          y.jsx("span", { children: "-1.0 inverse" }),
                          y.jsx("span", { children: "+1.0 synergy" }),
                        ],
                      }),
                    ],
                  }),
                ],
              }),
              y.jsxs("div", {
                className:
                  "bg-white/5 backdrop-blur-md border border-white/10 rounded-2xl p-4 shadow-xl",
                children: [
                  y.jsxs("h3", {
                    className:
                      "text-xs font-semibold tracking-wider text-slate-400 uppercase flex items-center justify-between gap-2 mb-3",
                    children: [
                      y.jsxs("span", {
                        className: "flex items-center gap-2",
                        children: [
                          y.jsx(e4, {
                            className: "w-3.5 h-3.5 text-indigo-400",
                          }),
                          " Global Benchmark Spreads",
                        ],
                      }),
                      y.jsx("span", {
                        className:
                          "text-[9px] text-emerald-500 border border-emerald-500/20 bg-emerald-500/10 px-1.5 py-0.5 rounded-sm font-bold tracking-wider",
                        children: "LIVE API",
                      }),
                    ],
                  }),
                  y.jsxs("div", {
                    className: "space-y-2 text-xs",
                    children: [
                      y.jsxs("div", {
                        className:
                          "p-2.5 bg-white/5 rounded-xl border border-white/10 flex justify-between items-center transition hover:bg-white/10",
                        children: [
                          y.jsxs("div", {
                            children: [
                              y.jsx("div", {
                                className:
                                  "flex items-center gap-1.5 font-semibold text-slate-200",
                                children: "Brent / WTI Spread",
                              }),
                              y.jsx("span", {
                                className:
                                  "text-[9px] text-slate-500 uppercase font-mono",
                                children: "Brent premium over WTI",
                              }),
                            ],
                          }),
                          y.jsxs("div", {
                            className: "text-right font-mono",
                            children: [
                              y.jsxs("span", {
                                className: `text-xs font-bold block ${c.brentPrice - c.wtiPrice >= 0 ? "text-emerald-400" : "text-red-400"}`,
                                children: [
                                  c.brentPrice - c.wtiPrice >= 0 ? "+" : "",
                                  "$",
                                  (c.brentPrice - c.wtiPrice).toFixed(2),
                                  "/bbl",
                                ],
                              }),
                              y.jsx("span", {
                                className: "text-[9px] text-slate-500",
                                children: "Global arbitrage",
                              }),
                            ],
                          }),
                        ],
                      }),
                      y.jsxs("div", {
                        className:
                          "p-2.5 bg-white/5 rounded-xl border border-white/10 flex justify-between items-center transition hover:bg-white/10",
                        children: [
                          y.jsxs("div", {
                            children: [
                              y.jsx("div", {
                                className:
                                  "flex items-center gap-1.5 font-semibold text-slate-200",
                                children: "Gasoline Crack Spread",
                              }),
                              y.jsx("span", {
                                className:
                                  "text-[9px] text-slate-500 uppercase font-mono",
                                children: "RBOB vs WTI Margin",
                              }),
                            ],
                          }),
                          y.jsxs("div", {
                            className: "text-right font-mono",
                            children: [
                              y.jsxs("span", {
                                className: `text-xs font-bold block ${c.gasolinePrice * 42 - c.wtiPrice >= 0 ? "text-emerald-400" : "text-red-400"}`,
                                children: [
                                  c.gasolinePrice * 42 - c.wtiPrice >= 0
                                    ? "+"
                                    : "",
                                  "$",
                                  (c.gasolinePrice * 42 - c.wtiPrice).toFixed(
                                    2,
                                  ),
                                  "/bbl",
                                ],
                              }),
                              y.jsx("span", {
                                className: "text-[9px] text-slate-500",
                                children: "Refinery margin",
                              }),
                            ],
                          }),
                        ],
                      }),
                      y.jsxs("div", {
                        className:
                          "p-2.5 bg-white/5 rounded-xl border border-white/10 flex justify-between items-center transition hover:bg-white/10",
                        children: [
                          y.jsxs("div", {
                            children: [
                              y.jsx("div", {
                                className:
                                  "flex items-center gap-1.5 font-semibold text-slate-200",
                                children: "Heating Oil Crack Spread",
                              }),
                              y.jsx("span", {
                                className:
                                  "text-[9px] text-slate-500 uppercase font-mono",
                                children: "ULSD vs WTI Margin",
                              }),
                            ],
                          }),
                          y.jsxs("div", {
                            className: "text-right font-mono",
                            children: [
                              y.jsxs("span", {
                                className: `text-xs font-bold block ${c.heatingOilPrice * 42 - c.wtiPrice >= 0 ? "text-emerald-400" : "text-red-400"}`,
                                children: [
                                  c.heatingOilPrice * 42 - c.wtiPrice >= 0
                                    ? "+"
                                    : "",
                                  "$",
                                  (c.heatingOilPrice * 42 - c.wtiPrice).toFixed(
                                    2,
                                  ),
                                  "/bbl",
                                ],
                              }),
                              y.jsx("span", {
                                className: "text-[9px] text-slate-500",
                                children: "Distillate margin",
                              }),
                            ],
                          }),
                        ],
                      }),
                    ],
                  }),
                ],
              }),
              y.jsxs("div", {
                className: "w-full",
                children: [
                  y.jsxs("div", {
                    className:
                      "bg-white/5 backdrop-blur-md border border-white/10 rounded-2xl p-4 shadow-xl mb-4",
                    children: [
                      y.jsxs("div", {
                        className:
                          "flex justify-between items-center border-b border-white/10 pb-2 mb-3",
                        children: [
                          y.jsx("span", {
                            className: "text-[12px] font-bold text-slate-200",
                            children: "Choke Point Watch",
                          }),
                          y.jsxs("span", {
                            className:
                              "text-[10px] text-slate-500 font-mono flex items-center gap-1",
                            children: [
                              y.jsx("span", {
                                className: `w-1.5 h-1.5 rounded-full ${_ ? "bg-emerald-500 animate-pulse" : "bg-rose-500"}`,
                              }),
                              "aisstream.io (live)",
                            ],
                          }),
                        ],
                      }),
                      y.jsx("div", {
                        className:
                          "text-[10px] text-slate-400 mb-3 leading-tight",
                        children:
                          "Visible maritime flow at strategic oil bottlenecks based on live AIS positional reports.",
                      }),
                      y.jsxs("div", {
                        className: "grid grid-cols-3 gap-2",
                        children: [
                          y.jsxs("div", {
                            className:
                              "flex flex-col bg-white/5 p-2 rounded-xl border border-white/10",
                            children: [
                              y.jsx("span", {
                                className:
                                  "text-[10px] font-bold text-slate-200 mb-1 leading-tight",
                                children: "Strait of Hormuz",
                              }),
                              y.jsx("span", {
                                className:
                                  "text-xl font-mono text-emerald-400 font-bold",
                                children: A.hormuz,
                              }),
                              y.jsx("span", {
                                className:
                                  "text-[8px] text-slate-500 font-mono mt-1",
                                children: "active vessels",
                              }),
                            ],
                          }),
                          y.jsxs("div", {
                            className:
                              "flex flex-col bg-white/5 p-2 rounded-xl border border-white/10",
                            children: [
                              y.jsx("span", {
                                className:
                                  "text-[10px] font-bold text-slate-200 mb-1 leading-tight",
                                children: "Suez Canal / Red Sea",
                              }),
                              y.jsx("span", {
                                className:
                                  "text-xl font-mono text-emerald-400 font-bold",
                                children: A.suez,
                              }),
                              y.jsx("span", {
                                className:
                                  "text-[8px] text-slate-500 font-mono mt-1",
                                children: "active vessels",
                              }),
                            ],
                          }),
                          y.jsxs("div", {
                            className:
                              "flex flex-col bg-white/5 p-2 rounded-xl border border-white/10",
                            children: [
                              y.jsx("span", {
                                className:
                                  "text-[10px] font-bold text-slate-200 mb-1 leading-tight",
                                children: "Strait of Malacca",
                              }),
                              y.jsx("span", {
                                className:
                                  "text-xl font-mono text-emerald-400 font-bold",
                                children: A.malacca,
                              }),
                              y.jsx("span", {
                                className:
                                  "text-[8px] text-slate-500 font-mono mt-1",
                                children: "active vessels",
                              }),
                            ],
                          }),
                        ],
                      }),
                    ],
                  }),
                  y.jsxs("div", {
                    className:
                      "bg-white/5 backdrop-blur-md border border-white/10 rounded-2xl p-4 shadow-xl mb-4",
                    children: [
                      y.jsxs("div", {
                        className:
                          "flex justify-between items-center border-b border-white/10 pb-2 mb-3",
                        children: [
                          y.jsx("span", {
                            className: "text-[12px] font-bold text-slate-200",
                            children: "Fundamentals Strip",
                          }),
                          y.jsx("span", {
                            className: "text-[10px] text-slate-500 font-mono",
                            children:
                              "source: EIA & Baker Hughes (real, weekly)",
                          }),
                        ],
                      }),
                      y.jsxs("div", {
                        className: "grid grid-cols-2  gap-4",
                        children: [
                          y.jsxs("div", {
                            className: "flex flex-col",
                            children: [
                              y.jsx("span", {
                                className:
                                  "text-[11px] font-bold text-slate-200 mb-0.5",
                                children: "Active US Rotary Rigs",
                              }),
                              y.jsxs("div", {
                                className: "flex items-baseline gap-1",
                                children: [
                                  y.jsx("span", {
                                    className:
                                      "text-lg font-mono text-slate-300",
                                    children: Ot ? Ot.totalRigs : "---",
                                  }),
                                  y.jsx("span", {
                                    className: "text-[10px] text-slate-400",
                                    children: "rigs",
                                  }),
                                ],
                              }),
                              y.jsxs("div", {
                                className: `text-[11px] font-bold ${Ot != null && Ot.totalRigs && (Ot == null ? void 0 : Ot.totalRigs) - (ie.length > 1 ? ie[ie.length - 2].totalRigs : Ot.totalRigs) >= 0 ? "text-emerald-400" : "text-rose-400"}`,
                                children: [
                                  Ot != null &&
                                  Ot.totalRigs &&
                                  (Ot == null ? void 0 : Ot.totalRigs) -
                                    (ie.length > 1
                                      ? ie[ie.length - 2].totalRigs
                                      : Ot.totalRigs) >=
                                    0
                                    ? "▲"
                                    : "▼",
                                  " ",
                                  Math.abs(
                                    Ot != null && Ot.totalRigs
                                      ? Ot.totalRigs -
                                          (ie.length > 1
                                            ? ie[ie.length - 2].totalRigs
                                            : Ot.totalRigs)
                                      : 0,
                                  ),
                                ],
                              }),
                              y.jsx("span", {
                                className:
                                  "text-[9px] text-slate-500 font-mono mt-1 leading-tight",
                                children: "Baker Hughes · oil + gas combined",
                              }),
                            ],
                          }),
                          y.jsxs("div", {
                            className: "flex flex-col",
                            children: [
                              y.jsx("span", {
                                className:
                                  "text-[11px] font-bold text-slate-200 mb-0.5",
                                children: "US Crude Storage",
                              }),
                              y.jsxs("div", {
                                className: "flex items-baseline gap-1",
                                children: [
                                  y.jsx("span", {
                                    className:
                                      "text-lg font-mono text-slate-300",
                                    children:
                                      ((wo =
                                        (nu =
                                          J == null
                                            ? void 0
                                            : J.crudeStorage) == null
                                          ? void 0
                                          : nu.value) == null
                                        ? void 0
                                        : wo.toFixed(1)) || "---",
                                  }),
                                  y.jsx("span", {
                                    className: "text-[10px] text-slate-400",
                                    children: "M bbl",
                                  }),
                                ],
                              }),
                              y.jsxs("div", {
                                className: `text-[11px] font-bold ${(sf = J == null ? void 0 : J.crudeStorage) != null && sf.change && J.crudeStorage.change > 0 ? "text-emerald-400" : (uf = J == null ? void 0 : J.crudeStorage) != null && uf.change && J.crudeStorage.change < 0 ? "text-rose-400" : "text-slate-400"}`,
                                children: [
                                  (fl = J == null ? void 0 : J.crudeStorage) !=
                                    null &&
                                  fl.change &&
                                  J.crudeStorage.change > 0
                                    ? "▲"
                                    : (or =
                                          J == null
                                            ? void 0
                                            : J.crudeStorage) != null &&
                                        or.change &&
                                        J.crudeStorage.change < 0
                                      ? "▼"
                                      : "▬",
                                  " ",
                                  Math.abs(
                                    ((So =
                                      J == null ? void 0 : J.crudeStorage) ==
                                    null
                                      ? void 0
                                      : So.change) || 0,
                                  ).toFixed(1),
                                ],
                              }),
                              y.jsx("span", {
                                className:
                                  "text-[9px] text-slate-500 font-mono mt-1 leading-tight",
                                children: "EIA commercial crude stocks",
                              }),
                            ],
                          }),
                          y.jsxs("div", {
                            className: "flex flex-col",
                            children: [
                              y.jsx("span", {
                                className:
                                  "text-[11px] font-bold text-slate-200 mb-0.5",
                                children: "OPEC Production",
                              }),
                              y.jsxs("div", {
                                className: "flex items-baseline gap-1",
                                children: [
                                  y.jsx("span", {
                                    className:
                                      "text-lg font-mono text-slate-300",
                                    children:
                                      ((Aa =
                                        (Oo =
                                          J == null
                                            ? void 0
                                            : J.opecProduction) == null
                                          ? void 0
                                          : Oo.value) == null
                                        ? void 0
                                        : Aa.toFixed(2)) || "---",
                                  }),
                                  y.jsx("span", {
                                    className: "text-[10px] text-slate-400",
                                    children: "M bpd",
                                  }),
                                ],
                              }),
                              y.jsxs("div", {
                                className: `text-[11px] font-bold ${(Ea = J == null ? void 0 : J.opecProduction) != null && Ea.change && J.opecProduction.change > 0 ? "text-emerald-400" : (ru = J == null ? void 0 : J.opecProduction) != null && ru.change && J.opecProduction.change < 0 ? "text-rose-400" : "text-slate-400"}`,
                                children: [
                                  (jo =
                                    J == null ? void 0 : J.opecProduction) !=
                                    null &&
                                  jo.change &&
                                  J.opecProduction.change > 0
                                    ? "▲ +"
                                    : (au =
                                          J == null
                                            ? void 0
                                            : J.opecProduction) != null &&
                                        au.change &&
                                        J.opecProduction.change < 0
                                      ? "▼ "
                                      : "▬ ",
                                  ((sr =
                                    (pi =
                                      J == null ? void 0 : J.opecProduction) ==
                                    null
                                      ? void 0
                                      : pi.change) == null
                                    ? void 0
                                    : sr.toFixed(2)) || "0.00",
                                ],
                              }),
                              y.jsx("span", {
                                className:
                                  "text-[9px] text-slate-500 font-mono mt-1 leading-tight",
                                children: "vs quota SIMULATED",
                              }),
                            ],
                          }),
                          y.jsxs("div", {
                            className: "flex flex-col",
                            children: [
                              y.jsx("span", {
                                className:
                                  "text-[11px] font-bold text-slate-200 mb-0.5",
                                children: "Cushing Inventory",
                              }),
                              y.jsxs("div", {
                                className: "flex items-baseline gap-1",
                                children: [
                                  y.jsx("span", {
                                    className:
                                      "text-lg font-mono text-slate-300",
                                    children:
                                      ((vi =
                                        (Ao =
                                          J == null
                                            ? void 0
                                            : J.cushingInventory) == null
                                          ? void 0
                                          : Ao.value) == null
                                        ? void 0
                                        : vi.toFixed(1)) || "---",
                                  }),
                                  y.jsx("span", {
                                    className: "text-[10px] text-slate-400",
                                    children: "M bbl",
                                  }),
                                ],
                              }),
                              y.jsxs("div", {
                                className: `text-[11px] font-bold ${(Cr = J == null ? void 0 : J.cushingInventory) != null && Cr.change && J.cushingInventory.change > 0 ? "text-emerald-400" : (Eo = J == null ? void 0 : J.cushingInventory) != null && Eo.change && J.cushingInventory.change < 0 ? "text-rose-400" : "text-slate-400"}`,
                                children: [
                                  (dl =
                                    J == null ? void 0 : J.cushingInventory) !=
                                    null &&
                                  dl.change &&
                                  J.cushingInventory.change > 0
                                    ? "▲"
                                    : (iu =
                                          J == null
                                            ? void 0
                                            : J.cushingInventory) != null &&
                                        iu.change &&
                                        J.cushingInventory.change < 0
                                      ? "▼"
                                      : "▬",
                                  " ",
                                  Math.abs(
                                    ((hl =
                                      J == null
                                        ? void 0
                                        : J.cushingInventory) == null
                                      ? void 0
                                      : hl.change) || 0,
                                  ).toFixed(1),
                                ],
                              }),
                              y.jsx("span", {
                                className:
                                  "text-[9px] text-slate-500 font-mono mt-1 leading-tight",
                                children: "WTI delivery hub stocks",
                              }),
                            ],
                          }),
                          y.jsxs("div", {
                            className: "flex flex-col",
                            children: [
                              y.jsx("span", {
                                className:
                                  "text-[11px] font-bold text-slate-200 mb-0.5",
                                children: "Refinery Utilization",
                              }),
                              y.jsxs("div", {
                                className: "flex items-baseline gap-1",
                                children: [
                                  y.jsx("span", {
                                    className:
                                      "text-lg font-mono text-slate-300",
                                    children:
                                      ((lu =
                                        (ml =
                                          J == null
                                            ? void 0
                                            : J.refineryUtilization) == null
                                          ? void 0
                                          : ml.value) == null
                                        ? void 0
                                        : lu.toFixed(1)) || "---",
                                  }),
                                  y.jsx("span", {
                                    className: "text-[10px] text-slate-400",
                                    children: "%",
                                  }),
                                ],
                              }),
                              y.jsxs("div", {
                                className: `text-[11px] font-bold ${(fn = J == null ? void 0 : J.refineryUtilization) != null && fn.change && J.refineryUtilization.change > 0 ? "text-emerald-400" : (Xr = J == null ? void 0 : J.refineryUtilization) != null && Xr.change && J.refineryUtilization.change < 0 ? "text-rose-400" : "text-slate-400"}`,
                                children: [
                                  (pl =
                                    J == null
                                      ? void 0
                                      : J.refineryUtilization) != null &&
                                  pl.change &&
                                  J.refineryUtilization.change > 0
                                    ? "▲"
                                    : (gi =
                                          J == null
                                            ? void 0
                                            : J.refineryUtilization) != null &&
                                        gi.change &&
                                        J.refineryUtilization.change < 0
                                      ? "▼"
                                      : "▬",
                                  " ",
                                  Math.abs(
                                    ((cf =
                                      J == null
                                        ? void 0
                                        : J.refineryUtilization) == null
                                      ? void 0
                                      : cf.change) || 0,
                                  ).toFixed(1),
                                ],
                              }),
                              y.jsx("span", {
                                className:
                                  "text-[9px] text-slate-500 font-mono mt-1 leading-tight",
                                children: "% of capacity running",
                              }),
                            ],
                          }),
                        ],
                      }),
                    ],
                  }),
                ],
              }),
              y.jsxs("div", {
                className:
                  "bg-white/5 backdrop-blur-md border border-white/10 rounded-2xl p-4 shadow-xl",
                children: [
                  y.jsx("h3", {
                    className:
                      "text-xs font-semibold tracking-wider text-slate-400 uppercase flex items-center justify-between mb-3 border-b border-white/10 pb-2",
                    children: y.jsx("span", {
                      className: "flex items-center gap-1.5",
                      children: "CFTC Commitment of Traders — NYMEX WTI",
                    }),
                  }),
                  Be
                    ? Be.length === 0
                      ? y.jsx("div", {
                          className:
                            "h-32 flex items-center justify-center text-slate-500 text-xs",
                          children: "No COT data available",
                        })
                      : y.jsxs("div", {
                          className: "text-left space-y-5",
                          children: [
                            y.jsxs("div", {
                              className: "text-xs text-slate-400 font-mono",
                              children: [
                                "report ",
                                new Date(Be[0].report_date_as_yyyy_mm_dd)
                                  .toISOString()
                                  .split("T")[0],
                                y.jsx("br", {}),
                                "CFTC Socrata API (Disaggregated, WTI 067411)",
                              ],
                            }),
                            y.jsxs("div", {
                              className: "grid grid-cols-2 gap-4",
                              children: [
                                (() => {
                                  const D =
                                      parseInt(
                                        Be[0].m_money_positions_long_all,
                                      ) || 0,
                                    B =
                                      parseInt(
                                        Be[0].m_money_positions_short_all,
                                      ) || 0,
                                    ne =
                                      parseInt(
                                        Be[0].change_in_m_money_long_all,
                                      ) || 0,
                                    ae =
                                      parseInt(
                                        Be[0].change_in_m_money_short_all,
                                      ) || 0,
                                    me = D - B,
                                    pe = ne - ae,
                                    ge = (ue) => (ue / 1e3).toFixed(1) + "k",
                                    Re = (ue) => (ue > 0 ? "+" : "") + ge(ue);
                                  return y.jsxs("div", {
                                    children: [
                                      y.jsx("div", {
                                        className:
                                          "text-sm font-bold text-slate-200",
                                        children: "Managed Money",
                                      }),
                                      y.jsxs("div", {
                                        className: `text-sm font-mono ${me >= 0 ? "text-emerald-400" : "text-rose-400"}`,
                                        children: [Re(me), " net"],
                                      }),
                                      y.jsxs("div", {
                                        className: `text-xs font-mono ${pe >= 0 ? "text-emerald-500" : "text-rose-500"}`,
                                        children: ["WoW ", Re(pe)],
                                      }),
                                      y.jsxs("div", {
                                        className:
                                          "text-xs font-mono text-slate-400",
                                        children: ["L ", ge(D), " · S ", ge(B)],
                                      }),
                                    ],
                                  });
                                })(),
                                (() => {
                                  const D =
                                      parseInt(
                                        Be[0].prod_merc_positions_long_all,
                                      ) || 0,
                                    B =
                                      parseInt(
                                        Be[0].prod_merc_positions_short_all,
                                      ) || 0,
                                    ne =
                                      parseInt(
                                        Be[0].change_in_prod_merc_long_all,
                                      ) || 0,
                                    ae =
                                      parseInt(
                                        Be[0].change_in_prod_merc_short_all,
                                      ) || 0,
                                    me = D - B,
                                    pe = ne - ae,
                                    ge = (ue) => (ue / 1e3).toFixed(1) + "k",
                                    Re = (ue) => (ue > 0 ? "+" : "") + ge(ue);
                                  return y.jsxs("div", {
                                    children: [
                                      y.jsx("div", {
                                        className:
                                          "text-sm font-bold text-slate-200",
                                        children: "Producers/Commercials",
                                      }),
                                      y.jsxs("div", {
                                        className: `text-sm font-mono ${me >= 0 ? "text-emerald-400" : "text-rose-400"}`,
                                        children: [Re(me), " net"],
                                      }),
                                      y.jsxs("div", {
                                        className: `text-xs font-mono ${pe >= 0 ? "text-emerald-500" : "text-rose-500"}`,
                                        children: ["WoW ", Re(pe)],
                                      }),
                                      y.jsxs("div", {
                                        className:
                                          "text-xs font-mono text-slate-400",
                                        children: ["L ", ge(D), " · S ", ge(B)],
                                      }),
                                    ],
                                  });
                                })(),
                                (() => {
                                  const D =
                                      parseInt(Be[0].swap_positions_long_all) ||
                                      0,
                                    B =
                                      parseInt(
                                        Be[0].swap_positions_short_all ||
                                          Be[0].swap__positions_short_all,
                                      ) || 0,
                                    ne =
                                      parseInt(Be[0].change_in_swap_long_all) ||
                                      0,
                                    ae =
                                      parseInt(
                                        Be[0].change_in_swap_short_all,
                                      ) || 0,
                                    me = D - B,
                                    pe = ne - ae,
                                    ge = (ue) => (ue / 1e3).toFixed(1) + "k",
                                    Re = (ue) => (ue > 0 ? "+" : "") + ge(ue);
                                  return y.jsxs("div", {
                                    children: [
                                      y.jsx("div", {
                                        className:
                                          "text-sm font-bold text-slate-200",
                                        children: "Swap Dealers",
                                      }),
                                      y.jsxs("div", {
                                        className: `text-sm font-mono ${me >= 0 ? "text-emerald-400" : "text-rose-400"}`,
                                        children: [Re(me), " net"],
                                      }),
                                      y.jsxs("div", {
                                        className: `text-xs font-mono ${pe >= 0 ? "text-emerald-500" : "text-rose-500"}`,
                                        children: ["WoW ", Re(pe)],
                                      }),
                                      y.jsxs("div", {
                                        className:
                                          "text-xs font-mono text-slate-400",
                                        children: ["L ", ge(D), " · S ", ge(B)],
                                      }),
                                    ],
                                  });
                                })(),
                                (() => {
                                  const D =
                                      parseInt(
                                        Be[0].other_rept_positions_long_all,
                                      ) || 0,
                                    B =
                                      parseInt(
                                        Be[0].other_rept_positions_short_all,
                                      ) || 0,
                                    ne =
                                      parseInt(
                                        Be[0].change_in_other_rept_long_all,
                                      ) || 0,
                                    ae =
                                      parseInt(
                                        Be[0].change_in_other_rept_short_all,
                                      ) || 0,
                                    me = D - B,
                                    pe = ne - ae,
                                    ge = (ue) => (ue / 1e3).toFixed(1) + "k",
                                    Re = (ue) => (ue > 0 ? "+" : "") + ge(ue);
                                  return y.jsxs("div", {
                                    children: [
                                      y.jsx("div", {
                                        className:
                                          "text-sm font-bold text-slate-200",
                                        children: "Other Reportables",
                                      }),
                                      y.jsxs("div", {
                                        className: `text-sm font-mono ${me >= 0 ? "text-emerald-400" : "text-rose-400"}`,
                                        children: [Re(me), " net"],
                                      }),
                                      y.jsxs("div", {
                                        className: `text-xs font-mono ${pe >= 0 ? "text-emerald-500" : "text-rose-500"}`,
                                        children: ["WoW ", Re(pe)],
                                      }),
                                      y.jsxs("div", {
                                        className:
                                          "text-xs font-mono text-slate-400",
                                        children: ["L ", ge(D), " · S ", ge(B)],
                                      }),
                                    ],
                                  });
                                })(),
                              ],
                            }),
                            y.jsx("div", {
                              className: "mt-2 pt-2 border-t border-white/10",
                              children: (() => {
                                const D =
                                    parseInt(Be[0].open_interest_all) || 0,
                                  B =
                                    parseInt(
                                      Be[0].change_in_open_interest_all,
                                    ) || 0,
                                  ne = (me) => (me / 1e3).toFixed(1) + "k",
                                  ae = (me) => (me > 0 ? "+" : "") + ne(me);
                                return y.jsxs("div", {
                                  children: [
                                    y.jsx("div", {
                                      className:
                                        "text-sm font-bold text-slate-200",
                                      children: "Open Interest",
                                    }),
                                    y.jsxs("div", {
                                      className:
                                        "text-sm font-mono text-slate-300",
                                      children: [ne(D), " contracts"],
                                    }),
                                    y.jsxs("div", {
                                      className: `text-xs font-mono ${B >= 0 ? "text-emerald-500" : "text-rose-500"}`,
                                      children: ["WoW ", ae(B)],
                                    }),
                                  ],
                                });
                              })(),
                            }),
                            y.jsxs("div", {
                              className:
                                "text-[10px] text-slate-500 leading-tight mt-3",
                              children: [
                                "total positions",
                                y.jsx("br", {}),
                                "Net = long minus short contracts (1 contract = 1,000 bbl). Managed Money = hedge funds / speculators. Producers/Commercials = physical hedgers. WoW = week-over-week change. Published Fridays for prior Tuesday's positions.",
                              ],
                            }),
                          ],
                        })
                    : y.jsx("div", {
                        className:
                          "h-32 flex items-center justify-center text-slate-500 text-xs animate-pulse",
                        children: "Loading COT Data...",
                      }),
                ],
              }),
              y.jsxs("div", {
                className:
                  "bg-white/5 backdrop-blur-md border border-white/10 rounded-2xl p-4 shadow-xl mb-4",
                children: [
                  y.jsxs("div", {
                    className:
                      "flex justify-between items-center border-b border-white/10 pb-2 mb-3",
                    children: [
                      y.jsx("span", {
                        className: "text-[12px] font-bold text-slate-200",
                        children: "PMI",
                      }),
                      y.jsx("span", {
                        className: "text-xs text-slate-500 font-mono",
                        children:
                          "FRED (St Louis Fed) — Federal Reserve regional manufacturing",
                      }),
                    ],
                  }),
                  !qt || qt.length === 0
                    ? y.jsx("div", {
                        className:
                          "flex items-center justify-center text-slate-500 text-xs py-4 animate-pulse",
                        children: "Awaiting API Key or Loading...",
                      })
                    : y.jsxs("div", {
                        children: [
                          y.jsxs("div", {
                            className:
                              "flex items-baseline justify-between mb-3",
                            children: [
                              y.jsx("h3", {
                                className:
                                  "text-[11px] font-bold text-slate-200",
                                children:
                                  "US Manufacturing Health — PMI Proxy (FRED Regional Fed Surveys)",
                              }),
                              y.jsx("div", {
                                className: `text-[10px] px-2 py-0.5 rounded font-bold ${parseFloat(qt[0].value) > 0 ? "bg-emerald-500/20 text-emerald-400" : "bg-rose-500/20 text-rose-400"}`,
                                children:
                                  parseFloat(qt[0].value) > 0
                                    ? "EXPANSION"
                                    : "CONTRACTION",
                              }),
                            ],
                          }),
                          y.jsxs("div", {
                            className: "grid grid-cols-4 gap-4 mt-2",
                            children: [
                              y.jsxs("div", {
                                className: "flex flex-col",
                                children: [
                                  y.jsx("span", {
                                    className: `text-2xl font-mono font-bold ${parseFloat(qt[0].value) > 0 ? "text-emerald-400" : "text-rose-400"}`,
                                    children: parseFloat(qt[0].value).toFixed(
                                      1,
                                    ),
                                  }),
                                  y.jsx("span", {
                                    className:
                                      "text-[9px] text-slate-500 mt-1 leading-tight",
                                    children:
                                      "Regional Fed composite (50 = neutral)",
                                  }),
                                ],
                              }),
                              y.jsxs("div", {
                                className: "flex flex-col",
                                children: [
                                  y.jsx("span", {
                                    className: `text-xl font-mono font-bold ${qt.length > 1 && parseFloat(qt[0].value) - parseFloat(qt[1].value) > 0 ? "text-emerald-400" : "text-rose-400"}`,
                                    children:
                                      qt.length > 1
                                        ? (parseFloat(qt[0].value) -
                                            parseFloat(qt[1].value) >
                                          0
                                            ? "+"
                                            : "") +
                                          (
                                            parseFloat(qt[0].value) -
                                            parseFloat(qt[1].value)
                                          ).toFixed(1)
                                        : "---",
                                  }),
                                  y.jsx("span", {
                                    className:
                                      "text-[9px] text-slate-500 mt-1 leading-tight",
                                    children: "vs last month",
                                  }),
                                ],
                              }),
                              y.jsxs("div", {
                                className: "flex flex-col",
                                children: [
                                  y.jsx("span", {
                                    className: `text-xl font-mono font-bold ${parseFloat(qt[0].value) > 0 ? "text-emerald-400" : "text-rose-400"}`,
                                    children:
                                      parseFloat(qt[0].value) > 0
                                        ? "expansion"
                                        : "contraction",
                                  }),
                                  y.jsx("span", {
                                    className:
                                      "text-[9px] text-slate-500 mt-1 leading-tight",
                                    children: "state",
                                  }),
                                ],
                              }),
                              y.jsxs("div", {
                                className: "flex flex-col",
                                children: [
                                  y.jsx("span", {
                                    className:
                                      "text-xl font-mono font-bold text-slate-300",
                                    children: "1",
                                  }),
                                  y.jsx("span", {
                                    className:
                                      "text-[9px] text-slate-500 mt-1 leading-tight",
                                    children: "surveys included",
                                  }),
                                ],
                              }),
                            ],
                          }),
                        ],
                      }),
                ],
              }),
            ],
          }),
          y.jsxs("section", {
            className: "xl:col-span-6 flex flex-col gap-4",
            children: [
              y.jsx("div", {
                className:
                  "bg-white/5 backdrop-blur-md border border-white/10 rounded-2xl p-4 shadow-xl flex flex-col justify-between",
                children: y.jsxs("div", {
                  className:
                    "flex flex-wrap items-center justify-between gap-4 border-b border-white/10 pb-3 mb-3",
                  children: [
                    y.jsxs("div", {
                      children: [
                        y.jsxs("h2", {
                          className:
                            "text-xs font-semibold tracking-wider text-slate-400 uppercase flex items-center gap-2",
                          children: [
                            y.jsx(ls, {
                              className:
                                "w-4 h-4 text-emerald-400 animate-pulse",
                            }),
                            " ",
                            xt,
                            " Interactive Futures Chart Terminal",
                          ],
                        }),
                        y.jsxs("span", {
                          className: "text-[10px] text-slate-450 font-medium",
                          children: [
                            xt === "WTI" &&
                              "West Texas Intermediate Crude Spot Price (USD / Barrel)",
                            xt === "Brent" &&
                              "North Sea Brent Blend Crude Spot Price (USD / Barrel)",
                            xt === "Gasoline" &&
                              "RBOB Premium Unleaded Gasoline NYMEX Spot (USD / Gallon)",
                            xt === "Heating Oil" &&
                              "No. 2 Heating Oil New York Harbor Spot (USD / Gallon)",
                          ],
                        }),
                        y.jsxs("div", {
                          className: "flex flex-wrap items-center gap-3",
                          children: [
                            y.jsx("div", {
                              className:
                                "flex items-center bg-white/5 p-1 rounded-xl border border-white/10",
                              children: [
                                "WTI",
                                "Brent",
                                "Gasoline",
                                "Heating Oil",
                              ].map((D) =>
                                y.jsx(
                                  "button",
                                  {
                                    type: "button",
                                    onClick: () => Xc(D),
                                    className: `px-2 py-1 text-[10px] rounded-lg cursor-pointer transition uppercase font-mono tracking-wider font-semibold ${xt === D ? "bg-emerald-500/20 text-emerald-300 font-bold" : "text-slate-400 hover:text-slate-200"}`,
                                    children:
                                      D === "Heating Oil" ? "Heating" : D,
                                  },
                                  D,
                                ),
                              ),
                            }),
                            y.jsxs("div", {
                              className:
                                "flex items-center bg-white/5 p-1 rounded-xl border border-white/10",
                              children: [
                                y.jsx("button", {
                                  type: "button",
                                  onClick: () => Sa("area"),
                                  className: `px-2.5 py-1 text-[10px] rounded-lg cursor-pointer transition uppercase font-mono tracking-wider font-semibold ${Mr === "area" ? "bg-indigo-500/25 text-indigo-300 font-bold" : "text-slate-400 hover:text-slate-200"}`,
                                  children: "Area",
                                }),
                                y.jsx("button", {
                                  type: "button",
                                  onClick: () => Sa("candle"),
                                  className: `px-2.5 py-1 text-[10px] rounded-lg cursor-pointer transition uppercase font-mono tracking-wider font-semibold ${Mr === "candle" ? "bg-indigo-500/25 text-indigo-300 font-bold" : "text-slate-400 hover:text-slate-200"}`,
                                  children: "Candles",
                                }),
                                y.jsx("button", {
                                  type: "button",
                                  onClick: () => Sa("tradingview"),
                                  className: `px-2.5 py-1 text-[10px] rounded-lg cursor-pointer transition uppercase font-mono tracking-wider font-semibold ${Mr === "tradingview" ? "bg-indigo-500/25 text-indigo-300 font-bold" : "text-slate-400 hover:text-slate-200"}`,
                                  children: "TradingView",
                                }),
                              ],
                            }),
                            y.jsxs("label", {
                              className:
                                "flex items-center gap-1.5 text-[11px] text-slate-400 hover:text-slate-200 cursor-pointer",
                              children: [
                                y.jsx("input", {
                                  type: "checkbox",
                                  checked: sn,
                                  onChange: () => po(!sn),
                                  className:
                                    "rounded border-white/15 bg-white/5 text-amber-500 focus:ring-0 cursor-pointer",
                                }),
                                y.jsx("span", { children: "SMA-50" }),
                              ],
                            }),
                            y.jsxs("label", {
                              className:
                                "flex items-center gap-1.5 text-[11px] text-slate-400 hover:text-slate-200 cursor-pointer",
                              children: [
                                y.jsx("input", {
                                  type: "checkbox",
                                  checked: Ys,
                                  onChange: () => vo(!Ys),
                                  className:
                                    "rounded border-white/15 bg-white/5 text-indigo-500 focus:ring-0 cursor-pointer",
                                }),
                                y.jsx("span", { children: "SMA-200" }),
                              ],
                            }),
                            y.jsxs("label", {
                              className:
                                "flex items-center gap-1.5 text-[11px] text-slate-400 hover:text-slate-200 cursor-pointer",
                              children: [
                                y.jsx("input", {
                                  type: "checkbox",
                                  checked: xa,
                                  onChange: () => wa(!xa),
                                  className:
                                    "rounded border-white/15 bg-white/5 text-pink-500 focus:ring-0 cursor-pointer",
                                }),
                                y.jsx("span", { children: "Bollinger Bands" }),
                              ],
                            }),
                            y.jsxs("label", {
                              className:
                                "flex items-center gap-1.5 text-[11px] text-slate-400 hover:text-slate-200 cursor-pointer mr-2",
                              children: [
                                y.jsx("input", {
                                  type: "checkbox",
                                  checked: li,
                                  onChange: () => Kr(!li),
                                  className:
                                    "rounded border-white/15 bg-white/5 text-cyan-500 focus:ring-0 cursor-pointer",
                                }),
                                y.jsx("span", {
                                  children: "Fibonacci retracements",
                                }),
                              ],
                            }),
                          ],
                        }),
                      ],
                    }),
                    Mr === "tradingview"
                      ? y.jsx("div", {
                          className: "h-[420px] w-full relative",
                          children: y.jsx(xY, { asset: xt }),
                        })
                      : y.jsx("div", {
                          className: "h-[280px] w-full relative",
                          children: (() => {
                            const D = l.map((ue, rt) => {
                                let dn = ue.wti,
                                  ut = ue.open ?? ue.wti,
                                  Tt = ue.close ?? ue.wti,
                                  hn = ue.high ?? ue.wti,
                                  Zt = ue.low ?? ue.wti;
                                if (xt === "Brent")
                                  ((dn = ue.brent),
                                    (ut = ue.brent_open ?? ue.brent),
                                    (Tt = ue.brent_close ?? ue.brent),
                                    (hn = ue.brent_high ?? ue.brent),
                                    (Zt = ue.brent_low ?? ue.brent));
                                else if (xt === "Gasoline") {
                                  const $e = ue.brent * 0.032 + 0.08;
                                  ((dn = ue.gasoline ?? $e),
                                    (ut = ue.gasoline_open ?? $e),
                                    (Tt = ue.gasoline_close ?? $e),
                                    (hn = ue.gasoline_high ?? $e),
                                    (Zt = ue.gasoline_low ?? $e));
                                } else if (xt === "Heating Oil") {
                                  const $e = ue.wti * 0.03 + 0.04;
                                  ((dn = ue.heatingOil ?? $e),
                                    (ut = ue.heatingOil_open ?? $e),
                                    (Tt = ue.heatingOil_close ?? $e),
                                    (hn = ue.heatingOil_high ?? $e),
                                    (Zt = ue.heatingOil_low ?? $e));
                                }
                                const bi = Math.max(0, rt - 9),
                                  Zr = l
                                    .slice(bi, rt + 1)
                                    .map(($e) =>
                                      xt === "Brent"
                                        ? $e.brent
                                        : xt === "Gasoline"
                                          ? ($e.gasoline ??
                                            $e.brent * 0.032 + 0.08)
                                          : xt === "Heating Oil"
                                            ? ($e.heatingOil ??
                                              $e.wti * 0.03 + 0.04)
                                            : $e.wti,
                                    ),
                                  Na =
                                    Zr.reduce(($e, wi) => $e + wi, 0) /
                                    Zr.length,
                                  su = Math.max(0, rt - 24),
                                  xi = l
                                    .slice(su, rt + 1)
                                    .map(($e) =>
                                      xt === "Brent"
                                        ? $e.brent
                                        : xt === "Gasoline"
                                          ? ($e.gasoline ??
                                            $e.brent * 0.032 + 0.08)
                                          : xt === "Heating Oil"
                                            ? ($e.heatingOil ??
                                              $e.wti * 0.03 + 0.04)
                                            : $e.wti,
                                    ),
                                  gl =
                                    xi.reduce(($e, wi) => $e + wi, 0) /
                                    xi.length,
                                  Mo =
                                    xt === "Gasoline" || xt === "Heating Oil"
                                      ? 0.04
                                      : 1.25,
                                  yl = Na + Mo,
                                  Dr = Na - Mo;
                                return {
                                  ...ue,
                                  activePrice: parseFloat(dn.toFixed(3)),
                                  openVal: parseFloat(ut.toFixed(3)),
                                  closeVal: parseFloat(Tt.toFixed(3)),
                                  highVal: parseFloat(hn.toFixed(3)),
                                  lowVal: parseFloat(Zt.toFixed(3)),
                                  candleWick: [
                                    parseFloat(Zt.toFixed(3)),
                                    parseFloat(hn.toFixed(3)),
                                  ],
                                  candleBody: [
                                    parseFloat(ut.toFixed(3)),
                                    parseFloat(Tt.toFixed(3)),
                                  ],
                                  sma50: parseFloat(Na.toFixed(3)),
                                  sma200: parseFloat(gl.toFixed(3)),
                                  upperBB: parseFloat(yl.toFixed(3)),
                                  lowerBB: parseFloat(Dr.toFixed(3)),
                                };
                              }),
                              B = xt === "Gasoline" || xt === "Heating Oil",
                              ne = (ue) => `$${ue.toFixed(B ? 3 : 2)}`;
                            let ae = 80.5,
                              me = 78.7,
                              pe = 77.2,
                              ge = 75.8,
                              Re = 73.5;
                            if (D.length > 0) {
                              const ue = D.map((Tt) => Tt.activePrice),
                                rt = Math.max(...ue),
                                dn = Math.min(...ue),
                                ut = rt - dn;
                              ut > 0 &&
                                ((ae = rt),
                                (me = rt - ut * 0.382),
                                (pe = rt - ut * 0.5),
                                (ge = rt - ut * 0.618),
                                (Re = dn));
                            }
                            return y.jsx(os, {
                              width: "100%",
                              height: "100%",
                              children: y.jsxs(bY, {
                                data: D,
                                margin: {
                                  top: 10,
                                  right: 30,
                                  left: 0,
                                  bottom: 0,
                                },
                                children: [
                                  y.jsx("defs", {
                                    children: y.jsxs("linearGradient", {
                                      id: "colorWti",
                                      x1: "0",
                                      y1: "0",
                                      x2: "0",
                                      y2: "1",
                                      children: [
                                        y.jsx("stop", {
                                          offset: "5%",
                                          stopColor: "#10b981",
                                          stopOpacity: 0.2,
                                        }),
                                        y.jsx("stop", {
                                          offset: "95%",
                                          stopColor: "#10b981",
                                          stopOpacity: 0,
                                        }),
                                      ],
                                    }),
                                  }),
                                  y.jsx(ql, {
                                    dataKey: "timestamp",
                                    stroke: "#475569",
                                    fontSize: 10,
                                    tickLine: !1,
                                  }),
                                  y.jsx(Fl, {
                                    domain: ["auto", "auto"],
                                    stroke: "#475569",
                                    fontSize: 10,
                                    tickLine: !1,
                                    orientation: "right",
                                    tickFormatter: (ue) =>
                                      ue.toFixed(B ? 3 : 1),
                                  }),
                                  y.jsx(hs, {
                                    contentStyle: {
                                      backgroundColor: "#0c1015",
                                      borderColor: "rgba(255,255,255,0.1)",
                                      color: "#f1f5f9",
                                      borderRadius: "12px",
                                    },
                                    labelStyle: {
                                      fontSize: "11px",
                                      color: "#94a3b8",
                                    },
                                    content: ({
                                      active: ue,
                                      payload: rt,
                                      label: dn,
                                    }) => {
                                      if (ue && rt && rt.length) {
                                        const ut = rt[0].payload;
                                        return y.jsxs("div", {
                                          className:
                                            "bg-slate-950/95 border border-white/15 p-3 rounded-2xl text-[11px] font-mono shadow-2xl backdrop-blur-md min-w-[140px]",
                                          children: [
                                            y.jsxs("p", {
                                              className:
                                                "text-slate-400 mb-1.5 border-b border-white/5 pb-1 font-bold",
                                              children: ["Time: ", dn],
                                            }),
                                            y.jsxs("p", {
                                              className:
                                                "text-indigo-400 mb-1.5 uppercase font-bold",
                                              children: [xt, " Spot"],
                                            }),
                                            Mr === "candle"
                                              ? y.jsxs("div", {
                                                  className: "space-y-1",
                                                  children: [
                                                    y.jsxs("p", {
                                                      className:
                                                        "flex justify-between gap-4 text-slate-405",
                                                      children: [
                                                        "Open: ",
                                                        y.jsx("span", {
                                                          className:
                                                            "text-slate-100 font-bold",
                                                          children: ne(
                                                            ut.openVal,
                                                          ),
                                                        }),
                                                      ],
                                                    }),
                                                    y.jsxs("p", {
                                                      className:
                                                        "flex justify-between gap-4 text-emerald-400 font-semibold",
                                                      children: [
                                                        "High: ",
                                                        y.jsx("span", {
                                                          className:
                                                            "text-slate-100 font-bold",
                                                          children: ne(
                                                            ut.highVal,
                                                          ),
                                                        }),
                                                      ],
                                                    }),
                                                    y.jsxs("p", {
                                                      className:
                                                        "flex justify-between gap-4 text-red-400 font-semibold",
                                                      children: [
                                                        "Low: ",
                                                        y.jsx("span", {
                                                          className:
                                                            "text-slate-100 font-bold",
                                                          children: ne(
                                                            ut.lowVal,
                                                          ),
                                                        }),
                                                      ],
                                                    }),
                                                    y.jsxs("p", {
                                                      className:
                                                        "flex justify-between gap-4 text-slate-405",
                                                      children: [
                                                        "Close: ",
                                                        y.jsx("span", {
                                                          className:
                                                            "text-slate-100 font-bold",
                                                          children: ne(
                                                            ut.closeVal,
                                                          ),
                                                        }),
                                                      ],
                                                    }),
                                                  ],
                                                })
                                              : y.jsxs("p", {
                                                  className:
                                                    "text-indigo-300 flex justify-between gap-4",
                                                  children: [
                                                    "Spot: ",
                                                    y.jsx("span", {
                                                      className:
                                                        "text-slate-100 font-bold",
                                                      children: ne(
                                                        ut.activePrice,
                                                      ),
                                                    }),
                                                  ],
                                                }),
                                            y.jsxs("p", {
                                              className:
                                                "text-slate-505 mt-2 text-[10px] border-t border-white/5 pt-1",
                                              children: [
                                                "Vol: ",
                                                ut.volume.toLocaleString(),
                                              ],
                                            }),
                                            rt.map((Tt, hn) => {
                                              if (
                                                Tt.name &&
                                                ![
                                                  "candleWick",
                                                  "candleBody",
                                                  "Wick",
                                                  "Body",
                                                  "activePrice",
                                                ].includes(Tt.name)
                                              ) {
                                                const Zt =
                                                  typeof Tt.value == "number"
                                                    ? Tt.value
                                                    : 0;
                                                return y.jsxs(
                                                  "p",
                                                  {
                                                    style: { color: Tt.stroke },
                                                    className:
                                                      "text-[10px] mt-0.5",
                                                    children: [
                                                      Tt.name,
                                                      ": ",
                                                      ne(Zt),
                                                    ],
                                                  },
                                                  hn,
                                                );
                                              }
                                              return null;
                                            }),
                                          ],
                                        });
                                      }
                                      return null;
                                    },
                                  }),
                                  Mr === "area"
                                    ? y.jsx(Gd, {
                                        type: "monotone",
                                        dataKey: "activePrice",
                                        stroke: "#10b981",
                                        strokeWidth: 2,
                                        fillOpacity: 1,
                                        fill: "url(#colorWti)",
                                        name: `${xt} Price`,
                                      })
                                    : [
                                        y.jsx(
                                          lc,
                                          {
                                            dataKey: "candleWick",
                                            barSize: 1,
                                            name: "Wick",
                                            children: D.map((ue, rt) =>
                                              y.jsx(
                                                zh,
                                                {
                                                  fill:
                                                    ue.closeVal >= ue.openVal
                                                      ? "#10b981"
                                                      : "#ef4444",
                                                },
                                                `wick-cell-${rt}`,
                                              ),
                                            ),
                                          },
                                          "wick",
                                        ),
                                        y.jsx(
                                          lc,
                                          {
                                            dataKey: "candleBody",
                                            barSize: 6,
                                            name: "Body",
                                            children: D.map((ue, rt) =>
                                              y.jsx(
                                                zh,
                                                {
                                                  fill:
                                                    ue.closeVal >= ue.openVal
                                                      ? "#10b981"
                                                      : "#ef4444",
                                                },
                                                `body-cell-${rt}`,
                                              ),
                                            ),
                                          },
                                          "body",
                                        ),
                                      ],
                                  sn &&
                                    y.jsx(xr, {
                                      type: "monotone",
                                      dataKey: "sma50",
                                      stroke: "#f59e0b",
                                      strokeWidth: 1.5,
                                      dot: !1,
                                      strokeDasharray: "3 3",
                                      name: "SMA 50",
                                    }),
                                  Ys &&
                                    y.jsx(xr, {
                                      type: "monotone",
                                      dataKey: "sma200",
                                      stroke: "#6366f1",
                                      strokeWidth: 1.5,
                                      dot: !1,
                                      strokeDasharray: "4 4",
                                      name: "SMA 200",
                                    }),
                                  xa &&
                                    y.jsx(xr, {
                                      type: "monotone",
                                      dataKey: "upperBB",
                                      stroke: "#ec4899",
                                      strokeWidth: 1,
                                      dot: !1,
                                      name: "Upper BB",
                                    }),
                                  xa &&
                                    y.jsx(xr, {
                                      type: "monotone",
                                      dataKey: "lowerBB",
                                      stroke: "#ec4899",
                                      strokeWidth: 1,
                                      dot: !1,
                                      name: "Lower BB",
                                    }),
                                  li &&
                                    l.length > 0 &&
                                    y.jsxs(Sg.Fragment, {
                                      children: [
                                        y.jsx(gs, {
                                          y: ae,
                                          label: {
                                            value: `Fib 100% (${ae.toFixed(B ? 3 : 2)})`,
                                            fill: "#ef4444",
                                            fontSize: 10,
                                            position: "insideRight",
                                          },
                                          stroke: "#ef4444",
                                          strokeDasharray: "2 4",
                                        }),
                                        y.jsx(gs, {
                                          y: me,
                                          label: {
                                            value: `Fib 61.8% (${me.toFixed(B ? 3 : 2)})`,
                                            fill: "#fb923c",
                                            fontSize: 10,
                                            position: "insideRight",
                                          },
                                          stroke: "#fb923c",
                                          strokeDasharray: "2 4",
                                        }),
                                        y.jsx(gs, {
                                          y: pe,
                                          label: {
                                            value: `Fib 50.0% (${pe.toFixed(B ? 3 : 2)})`,
                                            fill: "#fbbf24",
                                            fontSize: 10,
                                            position: "insideRight",
                                          },
                                          stroke: "#fbbf24",
                                          strokeDasharray: "2 4",
                                        }),
                                        y.jsx(gs, {
                                          y: ge,
                                          label: {
                                            value: `Fib 38.2% (${ge.toFixed(B ? 3 : 2)})`,
                                            fill: "#22c55e",
                                            fontSize: 10,
                                            position: "insideRight",
                                          },
                                          stroke: "#22c55e",
                                          strokeDasharray: "2 4",
                                        }),
                                        y.jsx(gs, {
                                          y: Re,
                                          label: {
                                            value: `Fib 0.0% (${Re.toFixed(B ? 3 : 2)})`,
                                            fill: "#10b981",
                                            fontSize: 10,
                                            position: "insideRight",
                                          },
                                          stroke: "#10b981",
                                          strokeDasharray: "2 4",
                                        }),
                                      ],
                                    }),
                                ],
                              }),
                            });
                          })(),
                        }),
                  ],
                }),
              }),
              y.jsx("div", {
                className:
                  "bg-white/5 backdrop-blur-md border border-white/10 rounded-2xl p-5 shadow-xl w-full",
                children: y.jsxs("div", {
                  className: "flex flex-col lg:flex-row lg:items-center gap-6",
                  children: [
                    y.jsxs("div", {
                      className: "lg:w-1/3 flex flex-col justify-between",
                      children: [
                        y.jsxs("div", {
                          children: [
                            y.jsxs("div", {
                              className: "flex items-center gap-2 mb-2",
                              children: [
                                y.jsxs("h3", {
                                  className:
                                    "text-xs font-semibold tracking-wider text-slate-400 uppercase flex items-center gap-1.5",
                                  children: [
                                    y.jsx(Iv, {
                                      className: "w-3.5 h-3.5 text-emerald-400",
                                    }),
                                    " Global Supply & Demand Balance",
                                  ],
                                }),
                                y.jsx("div", {
                                  className: `px-1.5 py-0.5 rounded-sm text-[8px] font-bold tracking-wider ${ri ? "bg-amber-500/10 text-amber-500 border border-amber-500/20" : "bg-emerald-500/10 text-emerald-500 border border-emerald-500/20"}`,
                                  children: ri ? "SIMULATED" : "LIVE API",
                                }),
                              ],
                            }),
                            y.jsx("p", {
                              className:
                                "text-[10px] text-slate-400 leading-normal mb-4",
                              children:
                                "Track global petroleum supply versus demand projections based on the latest EIA Short-Term Energy Outlook.",
                            }),
                          ],
                        }),
                        y.jsx("div", {
                          className: "space-y-2",
                          children: y.jsxs("div", {
                            className: "grid grid-cols-3 gap-2",
                            children: [
                              y.jsxs("div", {
                                className:
                                  "bg-[#0c1015]/40 p-2.5 rounded-xl border border-white/10 text-center",
                                children: [
                                  y.jsx("span", {
                                    className:
                                      "text-[8px] text-slate-500 block font-mono",
                                    children: "GLO SUPPLY",
                                  }),
                                  y.jsxs("span", {
                                    className:
                                      "text-xs font-bold text-emerald-400",
                                    children: [
                                      ((_o =
                                        (No = et[et.length - 1]) == null
                                          ? void 0
                                          : No.supply) == null
                                        ? void 0
                                        : _o.toFixed(1)) || "N/A",
                                      " mb/d",
                                    ],
                                  }),
                                ],
                              }),
                              y.jsxs("div", {
                                className:
                                  "bg-[#0c1015]/40 p-2.5 rounded-xl border border-white/10 text-center",
                                children: [
                                  y.jsx("span", {
                                    className:
                                      "text-[8px] text-slate-500 block font-mono",
                                    children: "GLO DEMAND",
                                  }),
                                  y.jsxs("span", {
                                    className:
                                      "text-xs font-bold text-indigo-400",
                                    children: [
                                      ((vl =
                                        (yi = et[et.length - 1]) == null
                                          ? void 0
                                          : yi.demand) == null
                                        ? void 0
                                        : vl.toFixed(1)) || "N/A",
                                      " mb/d",
                                    ],
                                  }),
                                ],
                              }),
                              y.jsxs("div", {
                                className:
                                  "bg-[#0c1015]/40 p-2.5 rounded-xl border border-white/10 text-center",
                                children: [
                                  y.jsx("span", {
                                    className:
                                      "text-[8px] text-slate-500 block font-mono",
                                    children: "BALANCE (NET)",
                                  }),
                                  y.jsxs("span", {
                                    className: `text-xs font-bold ${Number((ou = et[et.length - 1]) == null ? void 0 : ou.netBalance) < 0 ? "text-red-400" : "text-emerald-400"}`,
                                    children: [
                                      ((ff = et[et.length - 1]) == null
                                        ? void 0
                                        : ff.netBalance) > 0
                                        ? "+"
                                        : "",
                                      ((hf =
                                        (df = et[et.length - 1]) == null
                                          ? void 0
                                          : df.netBalance) == null
                                        ? void 0
                                        : hf.toFixed(1)) || "N/A",
                                      " mb/d",
                                    ],
                                  }),
                                ],
                              }),
                            ],
                          }),
                        }),
                      ],
                    }),
                    y.jsx("div", {
                      className: "lg:w-2/3 h-44 w-full",
                      children: y.jsx(os, {
                        width: "100%",
                        height: "100%",
                        children: y.jsxs(vY, {
                          data: et,
                          margin: { top: 5, right: 10, left: -20, bottom: 5 },
                          children: [
                            y.jsx(ql, {
                              dataKey: "period",
                              fontSize: 9,
                              stroke: "#475569",
                            }),
                            y.jsx(Fl, {
                              domain: [98, 107],
                              fontSize: 9,
                              stroke: "#475569",
                            }),
                            y.jsx(hs, {
                              contentStyle: {
                                backgroundColor: "#0c1015",
                                fontSize: 10,
                                borderRadius: "8px",
                                borderColor: "rgba(255,255,255,0.1)",
                              },
                            }),
                            y.jsx(rc, {
                              verticalAlign: "top",
                              height: 24,
                              iconSize: 10,
                              wrapperStyle: { fontSize: 9 },
                            }),
                            y.jsx(lc, {
                              dataKey: "supply",
                              fill: "#10b981",
                              name: "Supply (mb/d)",
                              radius: [3, 3, 0, 0],
                            }),
                            y.jsx(lc, {
                              dataKey: "demand",
                              fill: "#6366f1",
                              name: "Demand (mb/d)",
                              radius: [3, 3, 0, 0],
                            }),
                          ],
                        }),
                      }),
                    }),
                  ],
                }),
              }),
              y.jsxs("div", {
                className: "space-y-4 w-full",
                children: [
                  y.jsx("div", {
                    className:
                      "bg-white/5 backdrop-blur-md border border-white/10 rounded-2xl p-5 shadow-xl w-full",
                    children: y.jsxs("div", {
                      className:
                        "flex flex-col lg:flex-row lg:items-center gap-6",
                      children: [
                        y.jsxs("div", {
                          className: "lg:w-1/3 flex flex-col justify-between",
                          children: [
                            y.jsxs("div", {
                              children: [
                                y.jsxs("h3", {
                                  className:
                                    "text-xs font-semibold tracking-wider text-slate-400 uppercase flex items-center gap-1.5 mb-2",
                                  children: [
                                    y.jsx(ls, {
                                      className: "w-3.5 h-3.5 text-indigo-400",
                                    }),
                                    " Crack Spreads (3-2-1 Margins)",
                                  ],
                                }),
                                y.jsx("p", {
                                  className:
                                    "text-[10px] text-slate-400 leading-normal mb-4",
                                  children:
                                    "Assesses typical refinery gross output profitability. Calculated under the industry standard 3-2-1 formula representing 3 barrels of crude oil refined into 2 barrels of clean gasoline and 1 barrel of heating oil/distillates.",
                                }),
                              ],
                            }),
                            y.jsxs("div", {
                              className:
                                "bg-[#0c1015]/40 p-3 rounded-xl border border-white/10 font-mono text-[10px] space-y-1",
                              children: [
                                y.jsxs("div", {
                                  className: "flex justify-between",
                                  children: [
                                    y.jsx("span", {
                                      className: "text-slate-500",
                                      children: "Target Feedstock:",
                                    }),
                                    y.jsx("span", {
                                      className: "text-slate-300 font-bold",
                                      children: "WTI Light Sweet",
                                    }),
                                  ],
                                }),
                                y.jsxs("div", {
                                  className: "flex justify-between",
                                  children: [
                                    y.jsx("span", {
                                      className: "text-slate-500",
                                      children: "Current 3-2-1 Crack Margin:",
                                    }),
                                    y.jsxs("span", {
                                      className: "text-purple-400 font-bold",
                                      children: [
                                        "$",
                                        ai.length > 0
                                          ? ai[ai.length - 1].crack321.toFixed(
                                              2,
                                            )
                                          : "0.00",
                                        "/bbl",
                                      ],
                                    }),
                                  ],
                                }),
                              ],
                            }),
                          ],
                        }),
                        y.jsx("div", {
                          className: "lg:w-2/3 h-44 w-full",
                          children: y.jsx(os, {
                            width: "100%",
                            height: "100%",
                            children: y.jsxs(zE, {
                              data: ai,
                              margin: {
                                top: 5,
                                right: 10,
                                left: -20,
                                bottom: 5,
                              },
                              children: [
                                y.jsx("defs", {
                                  children: y.jsxs("linearGradient", {
                                    id: "crack",
                                    x1: "0",
                                    y1: "0",
                                    x2: "0",
                                    y2: "1",
                                    children: [
                                      y.jsx("stop", {
                                        offset: "5%",
                                        stopColor: "#a855f7",
                                        stopOpacity: 0.25,
                                      }),
                                      y.jsx("stop", {
                                        offset: "95%",
                                        stopColor: "#a855f7",
                                        stopOpacity: 0,
                                      }),
                                    ],
                                  }),
                                }),
                                y.jsx(ql, {
                                  dataKey: "timeIndex",
                                  fontSize: 9,
                                  stroke: "#475569",
                                }),
                                y.jsx(Fl, { fontSize: 9, stroke: "#475569" }),
                                y.jsx(hs, {
                                  contentStyle: {
                                    backgroundColor: "#0c1015",
                                    fontSize: 10,
                                    borderRadius: "8px",
                                    borderColor: "rgba(255,255,255,0.1)",
                                  },
                                }),
                                y.jsx(rc, {
                                  verticalAlign: "top",
                                  height: 24,
                                  iconSize: 10,
                                  wrapperStyle: { fontSize: 9 },
                                }),
                                y.jsx(Gd, {
                                  type: "monotone",
                                  dataKey: "crack321",
                                  stroke: "#a855f7",
                                  fillOpacity: 1,
                                  fill: "url(#crack)",
                                  strokeWidth: 1.5,
                                  name: "3-2-1 Crack Margin ($/bbl)",
                                }),
                                y.jsx(xr, {
                                  type: "monotone",
                                  dataKey: "gasolineCrack",
                                  stroke: "#10b981",
                                  strokeWidth: 1,
                                  dot: !1,
                                  name: "Gasoline Spread",
                                }),
                                y.jsx(xr, {
                                  type: "monotone",
                                  dataKey: "distillateCrack",
                                  stroke: "#f59e0b",
                                  strokeWidth: 1,
                                  dot: !1,
                                  name: "Distillate Spread",
                                }),
                              ],
                            }),
                          }),
                        }),
                      ],
                    }),
                  }),
                  (() => {
                    const D = l.map((ae) => {
                        const me = ae.wti,
                          pe = ae.brent,
                          ge = ae.gasoline ?? pe * 0.032 + 0.08,
                          Re = ae.heatingOil ?? me * 0.03 + 0.04,
                          ue = ge * 42,
                          rt = Re * 42,
                          dn = parseFloat((ue + rt - 2 * me).toFixed(2)),
                          ut = 38.5;
                        return {
                          timeIndex: ae.timestamp,
                          flyValue: dn,
                          upperLimit: parseFloat((ut + 5.5).toFixed(2)),
                          lowerLimit: parseFloat((ut - 5.5).toFixed(2)),
                          mean: ut,
                        };
                      }),
                      B = D.length > 0 ? D[D.length - 1].flyValue : 0,
                      ne = D.length > 1 ? B > D[D.length - 2].flyValue : !0;
                    return y.jsx("div", {
                      className:
                        "bg-white/5 backdrop-blur-md border border-white/10 rounded-2xl p-5 shadow-xl w-full",
                      children: y.jsxs("div", {
                        className:
                          "flex flex-col lg:flex-row lg:items-center gap-6",
                        children: [
                          y.jsxs("div", {
                            className: "lg:w-1/3 flex flex-col justify-between",
                            children: [
                              y.jsxs("div", {
                                children: [
                                  y.jsxs("div", {
                                    className:
                                      "flex items-center justify-between gap-2 mb-2",
                                    children: [
                                      y.jsxs("h3", {
                                        className:
                                          "text-xs font-semibold tracking-wider text-slate-400 uppercase flex items-center gap-1.5",
                                        children: [
                                          y.jsx(Iv, {
                                            className:
                                              "w-3.5 h-3.5 text-violet-400",
                                          }),
                                          " Product & Crude FLY (Butterfly)",
                                        ],
                                      }),
                                      y.jsx("span", {
                                        className: `text-[9px] font-mono font-bold px-1.5 py-0.5 rounded ${ne ? "bg-emerald-500/10 text-emerald-400 border border-emerald-500/20" : "bg-amber-500/10 text-amber-400 border border-amber-500/20"}`,
                                        children: ne
                                          ? "▲ Widening Fly"
                                          : "▼ Mean Reverting",
                                      }),
                                    ],
                                  }),
                                  y.jsxs("p", {
                                    className:
                                      "text-[10px] text-slate-400 leading-normal mb-4",
                                    children: [
                                      "Structure: ",
                                      y.jsx("code", {
                                        className:
                                          "text-slate-300 font-mono font-semibold bg-white/5 px-1 py-0.2 rounded",
                                        children: "(RBOB + HO) - (2 × WTI)",
                                      }),
                                      ". Tracks absolute value difference of product gains relative to crude inputs. Helps detect overbought margins.",
                                    ],
                                  }),
                                ],
                              }),
                              y.jsxs("div", {
                                className:
                                  "bg-[#0c1015]/40 p-3 rounded-xl border border-white/10 font-mono text-[10px] space-y-1",
                                children: [
                                  y.jsxs("div", {
                                    className: "flex justify-between",
                                    children: [
                                      y.jsx("span", {
                                        className: "text-slate-500",
                                        children: "Current FLY Margin:",
                                      }),
                                      y.jsxs("span", {
                                        className: "text-violet-400 font-bold",
                                        children: ["$", B.toFixed(2), "/bbl"],
                                      }),
                                    ],
                                  }),
                                  y.jsxs("div", {
                                    className: "flex justify-between",
                                    children: [
                                      y.jsx("span", {
                                        className: "text-slate-500",
                                        children: "Median Basis:",
                                      }),
                                      y.jsx("span", {
                                        className: "text-slate-400",
                                        children: "$38.50/bbl",
                                      }),
                                    ],
                                  }),
                                ],
                              }),
                            ],
                          }),
                          y.jsx("div", {
                            className: "lg:w-2/3 h-44 w-full",
                            children: y.jsx(os, {
                              width: "100%",
                              height: "100%",
                              children: y.jsxs(RE, {
                                data: D,
                                margin: {
                                  top: 5,
                                  right: 10,
                                  left: -20,
                                  bottom: 5,
                                },
                                children: [
                                  y.jsx(ql, { dataKey: "timeIndex", hide: !0 }),
                                  y.jsx(Fl, {
                                    domain: ["auto", "auto"],
                                    fontSize: 9,
                                    stroke: "#475569",
                                  }),
                                  y.jsx(hs, {
                                    contentStyle: {
                                      backgroundColor: "#0c1015",
                                      fontSize: 10,
                                      borderRadius: "8px",
                                      borderColor: "rgba(255,255,255,0.1)",
                                    },
                                  }),
                                  y.jsx(rc, {
                                    verticalAlign: "top",
                                    height: 24,
                                    iconSize: 10,
                                    wrapperStyle: { fontSize: 9 },
                                  }),
                                  y.jsx(xr, {
                                    type: "monotone",
                                    dataKey: "flyValue",
                                    stroke: "#c084fc",
                                    strokeWidth: 1.8,
                                    dot: !1,
                                    name: "Butterfly Spread ($)",
                                  }),
                                  y.jsx(xr, {
                                    type: "monotone",
                                    dataKey: "upperLimit",
                                    stroke: "#f43f5e",
                                    strokeWidth: 1,
                                    strokeDasharray: "3 3",
                                    dot: !1,
                                    name: "Overbought (+2σ)",
                                  }),
                                  y.jsx(xr, {
                                    type: "monotone",
                                    dataKey: "lowerLimit",
                                    stroke: "#10b981",
                                    strokeWidth: 1,
                                    strokeDasharray: "3 3",
                                    dot: !1,
                                    name: "Oversold (-2σ)",
                                  }),
                                  y.jsx(xr, {
                                    type: "monotone",
                                    dataKey: "mean",
                                    stroke: "#64748b",
                                    strokeWidth: 1,
                                    strokeDasharray: "5 5",
                                    dot: !1,
                                    name: "Median Basis",
                                  }),
                                ],
                              }),
                            }),
                          }),
                        ],
                      }),
                    });
                  })(),
                  y.jsx("div", {
                    className:
                      "bg-white/5 backdrop-blur-md border border-white/10 rounded-2xl p-5 shadow-xl w-full",
                    children: y.jsxs("div", {
                      className:
                        "flex flex-col lg:flex-row lg:items-center gap-6",
                      children: [
                        y.jsxs("div", {
                          className: "lg:w-1/3 flex flex-col justify-between",
                          children: [
                            y.jsxs("div", {
                              children: [
                                y.jsxs("div", {
                                  className:
                                    "flex items-center justify-between gap-2 mb-2",
                                  children: [
                                    y.jsxs("h3", {
                                      className:
                                        "text-xs font-semibold tracking-wider text-slate-400 uppercase flex items-center gap-1.5",
                                      children: [
                                        y.jsx(Bv, {
                                          className:
                                            "w-3.5 h-3.5 text-blue-400",
                                        }),
                                        " Price Delivery Forward Curve",
                                      ],
                                    }),
                                    y.jsxs("button", {
                                      onClick: () => {
                                        (Ks(!ii),
                                          Ke(
                                            "Curve shape reflects live Yahoo Finance data. Structure toggle bypassed.",
                                            "info",
                                          ));
                                      },
                                      className:
                                        "text-[9px] bg-white/5 border border-white/10 hover:bg-white/20 text-indigo-405 font-mono px-2 py-1 rounded-xl transition uppercase cursor-pointer",
                                      children: [
                                        "Structure: ",
                                        ii ? "Backwardation" : "Contango",
                                      ],
                                    }),
                                  ],
                                }),
                                y.jsx("p", {
                                  className:
                                    "text-[10px] text-slate-400 leading-normal mb-4",
                                  children:
                                    "Plots the futures term structure of contracts expiring across sequential tenors (M1 to M6). Toggle to visualize market supply glut (Contango) versus tight prompt physical delivery demand (Backwardation).",
                                }),
                              ],
                            }),
                            y.jsxs("div", {
                              className:
                                "bg-[#0c1015]/40 p-3 rounded-xl border border-white/10 font-mono text-[10px] space-y-1",
                              children: [
                                y.jsxs("div", {
                                  className: "flex justify-between",
                                  children: [
                                    y.jsx("span", {
                                      className: "text-slate-500",
                                      children: "Prompt Contract (M1):",
                                    }),
                                    y.jsxs("span", {
                                      className: "text-orange-400 font-bold",
                                      children: [
                                        "$",
                                        (To = ho[0]) == null
                                          ? void 0
                                          : To.price.toFixed(2),
                                        "/bbl",
                                      ],
                                    }),
                                  ],
                                }),
                                y.jsxs("div", {
                                  className: "flex justify-between",
                                  children: [
                                    y.jsx("span", {
                                      className: "text-slate-500",
                                      children: "Back Tenor (M4):",
                                    }),
                                    y.jsxs("span", {
                                      className: "text-slate-400 font-bold",
                                      children: [
                                        "$",
                                        (mf = ho[ho.length - 1]) == null
                                          ? void 0
                                          : mf.price.toFixed(2),
                                        "/bbl",
                                      ],
                                    }),
                                  ],
                                }),
                              ],
                            }),
                          ],
                        }),
                        y.jsx("div", {
                          className: "lg:w-2/3 h-44 w-full",
                          children: y.jsx(os, {
                            width: "100%",
                            height: "100%",
                            children: y.jsxs(RE, {
                              data: ho,
                              margin: {
                                top: 5,
                                right: 10,
                                left: -20,
                                bottom: 5,
                              },
                              children: [
                                y.jsx(ql, {
                                  dataKey: "contract",
                                  fontSize: 9,
                                  stroke: "#475569",
                                }),
                                y.jsx(Fl, {
                                  domain: ["auto", "auto"],
                                  fontSize: 9,
                                  stroke: "#475569",
                                }),
                                y.jsx(hs, {
                                  contentStyle: {
                                    backgroundColor: "#0c1015",
                                    fontSize: 10,
                                    borderRadius: "8px",
                                    borderColor: "rgba(255,255,255,0.1)",
                                  },
                                }),
                                y.jsx(rc, {
                                  verticalAlign: "top",
                                  height: 24,
                                  iconSize: 10,
                                  wrapperStyle: { fontSize: 9 },
                                }),
                                y.jsx(xr, {
                                  type: "monotone",
                                  dataKey: "price",
                                  stroke: "#fb923c",
                                  strokeWidth: 2,
                                  activeDot: { r: 4 },
                                  name: "Expiring Forward Price",
                                }),
                              ],
                            }),
                          }),
                        }),
                      ],
                    }),
                  }),
                ],
              }),
              y.jsxs("div", {
                className:
                  "bg-white/5 backdrop-blur-md border border-white/10 rounded-2xl p-4 shadow-xl",
                children: [
                  y.jsxs("h3", {
                    className:
                      "text-xs font-semibold tracking-wider text-slate-400 uppercase flex items-center justify-between mb-3 animate-fade-in",
                    children: [
                      y.jsxs("span", {
                        className: "flex items-center gap-1.5",
                        children: [
                          y.jsx(ls, {
                            className: "w-3.5 h-3.5 text-emerald-450",
                          }),
                          " Equity Balance Curve",
                        ],
                      }),
                      y.jsxs("span", {
                        className: "text-[10px] text-emerald-450 font-mono",
                        children: [
                          "Max Drawdown (MDD): ",
                          y.jsxs("span", {
                            className: "font-bold",
                            children: [c.maxDrawdown, "%"],
                          }),
                        ],
                      }),
                    ],
                  }),
                  y.jsxs("div", {
                    className:
                      "h-28 w-full bg-slate-950/20 p-2.5 rounded-2xl border border-white/10 relative",
                    children: [
                      c.maxDrawdown > 0 &&
                        y.jsxs("div", {
                          className:
                            "absolute top-2 right-4 text-[9px] text-red-400 font-mono uppercase bg-red-950/20 border border-red-500/20 px-1.5 py-0.5 rounded-xl flex items-center gap-1",
                          children: [
                            y.jsx($E, { className: "w-3 h-3" }),
                            " Under High-Water drawdown!",
                          ],
                        }),
                      y.jsx("div", {
                        className:
                          "absolute top-1 left-2 text-[8px] font-mono text-slate-650 uppercase z-10",
                        children: "PORTFOLIO CAPITAL EQUITIES WATERMARK",
                      }),
                      y.jsxs("div", {
                        className: "w-full h-full flex flex-col justify-end",
                        children: [
                          y.jsx("div", {
                            className: "flex-1 flex items-end",
                            children: y.jsx("div", {
                              className:
                                "w-full h-1/2 flex items-stretch gap-1",
                              children: Array.from({ length: 45 }).map(
                                (D, B) => {
                                  const ne = Math.sin(B / 6) * 15,
                                    ae = Math.cos(B / 3) * 5,
                                    me = 40 + ne + ae,
                                    pe = B > 30;
                                  return y.jsx(
                                    "div",
                                    {
                                      title: `Segment ${B}`,
                                      className: `flex-1 rounded-sm transition-all duration-300 ${pe ? "bg-red-500/35 border-t border-red-400" : "bg-emerald-500/15"}`,
                                      style: {
                                        height: `${Math.max(10, Math.min(100, me))}%`,
                                      },
                                    },
                                    B,
                                  );
                                },
                              ),
                            }),
                          }),
                          y.jsxs("div", {
                            className:
                              "flex justify-between items-center text-[9px] text-slate-500 mt-1.5 font-mono",
                            children: [
                              y.jsx("span", {
                                children: "Start capitalization ($10M)",
                              }),
                              y.jsxs("span", {
                                className:
                                  "text-emerald-400 font-bold font-numeric",
                                children: [
                                  "Current Equity: $",
                                  c.portfolioValue.toLocaleString(void 0, {
                                    maximumFractionDigits: 0,
                                  }),
                                ],
                              }),
                            ],
                          }),
                        ],
                      }),
                    ],
                  }),
                  y.jsxs("div", {
                    className: "mt-3 overflow-x-auto",
                    children: [
                      y.jsx("span", {
                        className:
                          "text-[10px] text-slate-550 uppercase font-mono block mb-1.5",
                        children: "Executed Trades Log History",
                      }),
                      Js.length === 0
                        ? y.jsx("div", {
                            className:
                              "text-[11px] text-slate-400 py-3 text-center border border-dashed border-white/10 rounded-xl font-mono bg-white/5",
                            children:
                              "No completed positions logged in this session yet. Use execution desk on the right.",
                          })
                        : y.jsx("div", {
                            className:
                              "max-h-24 overflow-y-auto space-y-1 pr-1 font-mono text-[10px]",
                            children: Js.map((D) =>
                              y.jsxs(
                                "div",
                                {
                                  className:
                                    "flex items-center justify-between p-1.5 border border-white/10 bg-white/5 rounded-xl mb-1 text-left",
                                  children: [
                                    y.jsxs("div", {
                                      className: "flex items-center gap-2",
                                      children: [
                                        y.jsx("span", {
                                          className: `font-bold uppercase text-[9px] px-1.5 py-0.5 rounded-xl ${D.side === "LONG" ? "bg-emerald-500/10 text-emerald-400" : "bg-red-500/10 text-red-400"}`,
                                          children: D.side,
                                        }),
                                        y.jsxs("span", {
                                          className:
                                            "text-slate-200 font-semibold",
                                          children: [
                                            D.sizeBarrels.toLocaleString(),
                                            " bbl ",
                                            D.symbol,
                                          ],
                                        }),
                                        y.jsxs("span", {
                                          className: "text-slate-500",
                                          children: [
                                            "Entry @ $",
                                            D.entryPrice.toFixed(2),
                                            " → Exit @ $",
                                            D.exitPrice.toFixed(2),
                                          ],
                                        }),
                                      ],
                                    }),
                                    y.jsxs("div", {
                                      className: "flex items-center gap-3",
                                      children: [
                                        y.jsx("span", {
                                          className:
                                            "text-[9px] text-slate-500 uppercase",
                                          children: D.exitReason,
                                        }),
                                        y.jsxs("span", {
                                          className: `font-bold ${D.realizedPl >= 0 ? "text-emerald-400" : "text-red-400"}`,
                                          children: [
                                            D.realizedPl >= 0 ? "+" : "",
                                            "$",
                                            D.realizedPl.toLocaleString(
                                              void 0,
                                              { maximumFractionDigits: 0 },
                                            ),
                                          ],
                                        }),
                                      ],
                                    }),
                                  ],
                                },
                                D.id,
                              ),
                            ),
                          }),
                    ],
                  }),
                ],
              }),
            ],
          }),
          y.jsxs("section", {
            className: "xl:col-span-3 flex flex-col gap-4",
            children: [
              y.jsxs("div", {
                className:
                  "bg-white/5 backdrop-blur-md border border-white/10 rounded-2xl p-4 shadow-xl",
                children: [
                  y.jsxs("h3", {
                    className:
                      "text-xs font-semibold tracking-wider text-slate-400 uppercase flex items-center justify-between mb-3 border-b border-white/10 pb-2",
                    children: [
                      y.jsxs("span", {
                        className: "flex items-center gap-1.5",
                        children: [
                          y.jsx(Og, {
                            className:
                              "w-3.5 h-3.5 text-indigo-400 animate-pulse",
                          }),
                          " Integrated Telemetry Logs",
                        ],
                      }),
                      y.jsx("span", {
                        className:
                          "w-2 h-2 rounded-full bg-emerald-500 animate-ping",
                      }),
                    ],
                  }),
                  y.jsx("div", {
                    className:
                      "space-y-1.5 max-h-[140px] overflow-y-auto pr-1 scrollbar-thin text-[10px] font-mono",
                    children:
                      Qc.length === 0
                        ? y.jsx("p", {
                            className:
                              "text-slate-500 text-center py-4 bg-white/5 rounded-xl border border-white/10",
                            children:
                              "SYSTEM READY: Listening for geopolitical or EIA storage volatility alerts...",
                          })
                        : Qc.map((D) =>
                            y.jsxs(
                              "div",
                              {
                                className:
                                  "p-1.5 bg-white/5 rounded-xl border border-white/10 flex items-start gap-1.5",
                                children: [
                                  y.jsx("span", {
                                    className:
                                      "text-[8px] text-slate-505 mt-0.5",
                                    children: D.time,
                                  }),
                                  y.jsx("p", {
                                    className: `flex-1 ${D.type === "alert" ? "text-red-400 font-bold" : D.type === "warning" ? "text-amber-400 font-semibold" : "text-slate-300"}`,
                                    children: D.msg,
                                  }),
                                ],
                              },
                              D.id,
                            ),
                          ),
                  }),
                ],
              }),
              y.jsxs("div", {
                className:
                  "bg-white/5 backdrop-blur-md border border-white/10 rounded-2xl p-4 shadow-xl flex-1 flex flex-col min-h-[380px]",
                children: [
                  y.jsxs("div", {
                    className: "flex items-center justify-between mb-2",
                    children: [
                      y.jsxs("h3", {
                        className:
                          "text-xs font-semibold tracking-wider text-slate-400 uppercase flex items-center gap-2",
                        children: [
                          y.jsx(i4, { className: "w-4 h-4 text-emerald-400" }),
                          " Catalyst Feed News",
                        ],
                      }),
                      y.jsxs("button", {
                        onClick: Rn,
                        disabled: K,
                        title:
                          "Generates random realistic oil market breaking news events using Gemini",
                        className:
                          "text-[9px] bg-white/10 text-amber-500 border border-white/15 hover:bg-white/20 px-2 py-1 rounded-xl flex items-center gap-1 font-mono uppercase cursor-pointer disabled:opacity-50 transition",
                        children: [
                          y.jsx(wy, {
                            className: "w-3 h-3 text-amber-500 animate-bounce",
                          }),
                          " Push Breaking Alert",
                        ],
                      }),
                    ],
                  }),
                  y.jsxs("div", {
                    className:
                      "flex bg-white/5 p-1 rounded-xl mb-3 border border-white/10 gap-1 text-[10px] font-semibold",
                    children: [
                      y.jsxs("button", {
                        type: "button",
                        onClick: () => cl("trump"),
                        className: `flex-1 flex items-center justify-center gap-0.5 py-1.5 rounded-lg uppercase transition cursor-pointer ${Z === "trump" ? "bg-indigo-500/10 text-indigo-400 border border-indigo-500/25 shadow-sm font-bold" : "text-slate-400 hover:text-slate-200"}`,
                        children: [
                          y.jsx("img", {
                            referrerPolicy: "no-referrer",
                            src: "https://flagcdn.com/us.svg",
                            alt: "US Flag",
                            className:
                              "w-3.5 h-2 rounded shadow shadow-sm opacity-90 object-cover",
                          }),
                          "Trump Feed",
                        ],
                      }),
                      y.jsxs("button", {
                        type: "button",
                        onClick: () => cl("oilprice"),
                        className: `flex-1 flex items-center justify-center gap-0.5 py-1.5 rounded-lg uppercase transition cursor-pointer ${Z === "oilprice" ? "bg-sky-500/10 text-sky-400 border border-sky-500/25 shadow-sm font-bold" : "text-slate-400 hover:text-slate-200"}`,
                        children: [
                          y.jsx(Iv, { className: "w-3.5 h-3.5 text-sky-400" }),
                          " OilPrice Live",
                        ],
                      }),
                    ],
                  }),
                  y.jsxs(y.Fragment, {
                    children: [
                      y.jsx("div", {
                        className:
                          "max-h-[500px] overflow-y-auto space-y-2 pr-1 scrollbar-thin",
                        children:
                          ul.length === 0
                            ? y.jsx("div", {
                                className:
                                  "text-center py-8 text-[11px] text-slate-500 font-mono px-4 border border-white/5 border-dashed rounded-xl",
                                children: U
                                  ? "Loading live feed from OilPrice.com..."
                                  : Z === "trump"
                                    ? "No live administration feeds active. Trigger actions via the Policy Desk or push breaking alerts."
                                    : Z === "oilprice"
                                      ? "Failed to load live feed. Ensure your server is online."
                                      : "No general market catalyst news active.",
                              })
                            : ul.map((D) =>
                                y.jsxs(
                                  "div",
                                  {
                                    onClick: () => z(D.id),
                                    className: `p-2.5 rounded-xl border transition cursor-pointer text-left ${C === D.id ? "bg-white/15 border-indigo-500/50" : "bg-white/5 hover:bg-white/10 border-white/10"}`,
                                    children: [
                                      y.jsxs("div", {
                                        className:
                                          "flex items-center justify-between text-[9px] font-mono mb-1.5",
                                        children: [
                                          y.jsx("span", {
                                            className: `px-1.5 py-0.5 rounded-xl text-[8px] uppercase ${D.category === "Geopolitical" ? "bg-red-500/10 text-red-400 border border-red-500/20" : D.category === "Downstream" ? "bg-purple-500/10 text-purple-400 border border-purple-500/20" : D.category === "Midstream" ? "bg-indigo-500/10 text-indigo-400 border border-indigo-500/20" : "bg-emerald-500/10 text-emerald-400 border border-emerald-500/20"}`,
                                            children: D.category,
                                          }),
                                          y.jsx("span", {
                                            className: "text-slate-500",
                                            children: D.time,
                                          }),
                                        ],
                                      }),
                                      y.jsx("h4", {
                                        className:
                                          "text-xs font-medium text-slate-100 leading-snug pb-1",
                                        children: D.headline,
                                      }),
                                      y.jsxs("div", {
                                        className:
                                          "flex items-center justify-between mt-2 text-[9px] text-slate-500 font-mono",
                                        children: [
                                          y.jsxs("span", {
                                            className:
                                              "flex items-center gap-1.5 flex-wrap",
                                            children: [
                                              y.jsxs("span", {
                                                children: [
                                                  "Source: ",
                                                  D.source,
                                                ],
                                              }),
                                              D.link &&
                                                y.jsxs("a", {
                                                  href: D.link,
                                                  target: "_blank",
                                                  rel: "noopener noreferrer",
                                                  onClick: (B) =>
                                                    B.stopPropagation(),
                                                  className:
                                                    "text-sky-400 hover:text-sky-300 hover:underline flex items-center gap-0.5",
                                                  title:
                                                    "Open full article on OilPrice.com",
                                                  children: [
                                                    "[Read ",
                                                    y.jsx(DS, {
                                                      className:
                                                        "w-2.5 h-2.5 inline",
                                                    }),
                                                    "]",
                                                  ],
                                                }),
                                              D.finbertScore !== void 0 &&
                                                y.jsxs("span", {
                                                  className: `px-1.5 py-0.2 rounded font-semibold ${D.finbertScore > 0.15 ? "bg-emerald-500/10 text-emerald-400 border border-emerald-500/20" : D.finbertScore < -0.15 ? "bg-red-500/10 text-red-400 border border-red-500/20" : "bg-slate-500/10 text-slate-400 border border-slate-500/20"}`,
                                                  children: [
                                                    "FinBERT: ",
                                                    D.finbertScore > 0
                                                      ? "+"
                                                      : "",
                                                    D.finbertScore.toFixed(2),
                                                  ],
                                                }),
                                            ],
                                          }),
                                          y.jsxs("span", {
                                            className: `font-bold ${D.impactRating === "High" ? "text-red-400" : "text-amber-400"}`,
                                            children: [
                                              D.impactRating,
                                              " Impact",
                                            ],
                                          }),
                                        ],
                                      }),
                                    ],
                                  },
                                  D.id,
                                ),
                              ),
                      }),
                      y.jsx("div", {
                        className:
                          "mt-3 pt-3 border-t border-white/10 shrink-0 flex flex-col justify-between text-xs",
                        children: y.jsxs("div", {
                          children: [
                            Ye.link &&
                              y.jsx("div", {
                                className: "mb-2.5",
                                children: y.jsxs("a", {
                                  href: Ye.link,
                                  target: "_blank",
                                  rel: "noopener noreferrer",
                                  className:
                                    "w-full flex items-center justify-center gap-1.5 px-3 py-1.5 bg-sky-500/10 hover:bg-sky-500/20 text-sky-400 hover:text-sky-300 border border-sky-500/20 rounded-xl font-mono text-[9px] uppercase tracking-wider transition shadow hover:shadow-md cursor-pointer",
                                  children: [
                                    "Read Full Article on OilPrice.com ",
                                    y.jsx(DS, { className: "w-3 h-3" }),
                                  ],
                                }),
                              }),
                            Ye.finbertScore !== void 0 &&
                              y.jsxs("div", {
                                className:
                                  "bg-white/5 p-2.5 rounded-xl border border-white/10 mb-3 text-xs",
                                children: [
                                  y.jsxs("div", {
                                    className:
                                      "flex items-center justify-between mb-1.5 font-mono",
                                    children: [
                                      y.jsx("span", {
                                        className:
                                          "text-[10px] text-slate-400 uppercase font-bold tracking-widest text-indigo-300",
                                        children: "📊 FinBERT NLP Sentiment",
                                      }),
                                      y.jsxs("span", {
                                        className: `font-bold px-1.5 py-0.5 rounded text-[9px] uppercase ${Ye.finbertScore > 0.15 ? "bg-emerald-500/15 text-emerald-400" : Ye.finbertScore < -0.15 ? "bg-red-500/15 text-red-400" : "bg-slate-500/15 text-slate-400"}`,
                                        children: [
                                          Ye.finbertScore > 0.15
                                            ? "BULLISH"
                                            : Ye.finbertScore < -0.15
                                              ? "BEARISH"
                                              : "NEUTRAL",
                                          " (",
                                          Ye.finbertScore > 0 ? "+" : "",
                                          Ye.finbertScore.toFixed(4),
                                          ")",
                                        ],
                                      }),
                                    ],
                                  }),
                                  y.jsx("div", {
                                    className:
                                      "relative h-2 w-full bg-gradient-to-r from-red-500/80 via-slate-650 to-emerald-500/80 rounded-full overflow-visible my-2.5 border border-white/5",
                                    children: y.jsx("div", {
                                      className:
                                        "absolute top-1/2 -translate-y-1/2 -translate-x-1/2 w-3.5 h-3.5 bg-white border-2 border-indigo-500 rounded-full shadow-lg transition-all duration-500 flex items-center justify-center",
                                      style: {
                                        left: `${((Ye.finbertScore + 1) / 2) * 100}%`,
                                      },
                                      children: y.jsx("div", {
                                        className:
                                          "w-1.5 h-1.5 bg-indigo-500 rounded-full",
                                      }),
                                    }),
                                  }),
                                  y.jsxs("div", {
                                    className:
                                      "flex justify-between text-[8px] text-slate-500 font-mono",
                                    children: [
                                      y.jsx("span", {
                                        children: "-1.0 BEARISH",
                                      }),
                                      y.jsx("span", {
                                        children: "0.0 NEUTRAL",
                                      }),
                                      y.jsx("span", {
                                        children: "+1.0 BULLISH",
                                      }),
                                    ],
                                  }),
                                ],
                              }),
                            y.jsxs("div", {
                              className:
                                "flex items-center justify-between mb-2",
                              children: [
                                y.jsx("span", {
                                  className:
                                    "text-[10px] text-slate-400 font-mono tracking-widest block uppercase font-bold text-indigo-400",
                                  children: "📡 Gemini AI Strategic Report",
                                }),
                                Ye.sentiment
                                  ? y.jsxs("span", {
                                      className: `text-[10px] font-mono uppercase font-bold px-1.5 py-0.5 rounded-xl ${Ye.sentiment === "Bullish" ? "bg-emerald-500/15 text-emerald-400" : Ye.sentiment === "Bearish" ? "bg-red-500/15 text-red-400" : "bg-slate-500/15 text-slate-400"}`,
                                      children: [
                                        Ye.sentiment,
                                        " (Conf: ",
                                        Ye.confidence,
                                        "%)",
                                      ],
                                    })
                                  : Ye.isAnalyzing
                                    ? y.jsx("span", {
                                        className:
                                          "text-[9px] font-mono text-amber-400 animate-pulse uppercase",
                                        children: "Gemini loading analysis...",
                                      })
                                    : null,
                              ],
                            }),
                            Ye.isAnalyzing
                              ? y.jsxs("div", {
                                  className:
                                    "py-6 text-center text-slate-400 font-mono text-[10px] space-y-2",
                                  children: [
                                    y.jsx(ls, {
                                      className:
                                        "w-5 h-5 text-indigo-400 animate-spin mx-auto",
                                    }),
                                    y.jsx("span", {
                                      children:
                                        "Executing full-stack intelligence query with Gemini 3.5...",
                                    }),
                                  ],
                                })
                              : Ye.sentiment
                                ? y.jsxs("div", {
                                    className:
                                      "space-y-2 text-[11px] leading-relaxed",
                                    children: [
                                      y.jsx("p", {
                                        className: "text-slate-300 font-medium",
                                        children: Ye.explanation,
                                      }),
                                      y.jsxs("div", {
                                        className:
                                          "grid grid-cols-2 gap-2 bg-white/5 p-2 rounded-xl border border-white/10 font-mono text-[10px]",
                                        children: [
                                          y.jsxs("div", {
                                            children: [
                                              y.jsx("span", {
                                                className:
                                                  "text-slate-500 block",
                                                children: "TRADE POSITION",
                                              }),
                                              y.jsx("span", {
                                                className: `font-bold uppercase ${Ye.recommendedTrade === "Long" ? "text-emerald-400" : Ye.recommendedTrade === "Short" ? "text-red-400" : "text-slate-400"}`,
                                                children:
                                                  Ye.recommendedTrade ||
                                                  "Hold Basis",
                                              }),
                                            ],
                                          }),
                                          y.jsxs("div", {
                                            children: [
                                              y.jsx("span", {
                                                className:
                                                  "text-slate-500 block",
                                                children: "TP / SL TARGET",
                                              }),
                                              y.jsxs("span", {
                                                className:
                                                  "text-slate-300 font-medium font-numeric",
                                                children: [
                                                  "Target: +$",
                                                  (pf = Ye.targetStop) == null
                                                    ? void 0
                                                    : pf.target.toFixed(2),
                                                ],
                                              }),
                                            ],
                                          }),
                                        ],
                                      }),
                                      Ye.impactTimeline &&
                                        y.jsxs("div", {
                                          className: "mt-2.5",
                                          children: [
                                            y.jsx("span", {
                                              className:
                                                "text-[9px] text-slate-400 font-mono uppercase tracking-widest block mb-1",
                                              children:
                                                "Estimated Reaction Horizon Timeline",
                                            }),
                                            y.jsx("div", {
                                              className: "h-20 w-full mt-1.5",
                                              children: y.jsx(os, {
                                                width: "100%",
                                                height: "100%",
                                                children: y.jsxs(zE, {
                                                  data: Ye.impactTimeline,
                                                  margin: {
                                                    top: 5,
                                                    right: 10,
                                                    left: -30,
                                                    bottom: 0,
                                                  },
                                                  children: [
                                                    y.jsx("defs", {
                                                      children: y.jsxs(
                                                        "linearGradient",
                                                        {
                                                          id: "horizonColor",
                                                          x1: "0",
                                                          y1: "0",
                                                          x2: "0",
                                                          y2: "1",
                                                          children: [
                                                            y.jsx("stop", {
                                                              offset: "5%",
                                                              stopColor:
                                                                Ye.sentiment ===
                                                                "Bullish"
                                                                  ? "#10b981"
                                                                  : "#ef4444",
                                                              stopOpacity: 0.25,
                                                            }),
                                                            y.jsx("stop", {
                                                              offset: "95%",
                                                              stopColor:
                                                                Ye.sentiment ===
                                                                "Bullish"
                                                                  ? "#10b981"
                                                                  : "#ef4444",
                                                              stopOpacity: 0,
                                                            }),
                                                          ],
                                                        },
                                                      ),
                                                    }),
                                                    y.jsx(ql, {
                                                      dataKey: "time",
                                                      fontSize: 7,
                                                      stroke: "#475569",
                                                      tickLine: !1,
                                                    }),
                                                    y.jsx(Fl, {
                                                      domain: ["auto", "auto"],
                                                      fontSize: 7,
                                                      stroke: "#475569",
                                                      tickLine: !1,
                                                    }),
                                                    y.jsx(hs, {
                                                      contentStyle: {
                                                        backgroundColor:
                                                          "#0c1015",
                                                        fontSize: 9,
                                                        borderRadius: "8px",
                                                        borderColor:
                                                          "rgba(255,255,255,0.1)",
                                                      },
                                                    }),
                                                    y.jsx(Gd, {
                                                      type: "monotone",
                                                      dataKey: "priceDelta",
                                                      stroke:
                                                        Ye.sentiment ===
                                                        "Bullish"
                                                          ? "#10b981"
                                                          : "#ef4444",
                                                      fillOpacity: 1,
                                                      fill: "url(#horizonColor)",
                                                      strokeWidth: 1,
                                                      name: "Est Delta (USD)",
                                                    }),
                                                  ],
                                                }),
                                              }),
                                            }),
                                          ],
                                        }),
                                    ],
                                  })
                                : y.jsxs("div", {
                                    className:
                                      "py-4 text-center bg-white/5 rounded-xl border border-white/10 border-dashed",
                                    children: [
                                      y.jsx("button", {
                                        onClick: () => kn(Ye),
                                        className:
                                          "text-xs bg-white/10 hover:bg-white/20 text-indigo-405 font-mono px-3.5 py-1.5 border border-white/10 shadow hover:shadow-lg rounded-xl uppercase cursor-pointer transition",
                                        children: "Analyze News",
                                      }),
                                      y.jsx("p", {
                                        className:
                                          "text-[9px] text-slate-500 mt-1",
                                        children:
                                          "Leverage Gemini to parse mechanical price delta curves.",
                                      }),
                                    ],
                                  }),
                          ],
                        }),
                      }),
                    ],
                  }),
                ],
              }),
              y.jsxs("div", {
                className:
                  "bg-slate-900 border border-slate-800 rounded-lg p-4 shadow-xl",
                children: [
                  y.jsxs("h3", {
                    className:
                      "text-xs font-semibold tracking-wider text-slate-400 uppercase flex items-center justify-between mb-2",
                    children: [
                      y.jsxs("span", {
                        className: "flex items-center gap-1.5",
                        children: [
                          y.jsx(o4, {
                            className: "w-4 h-4 text-emerald-400 animate-pulse",
                          }),
                          " Trade Execution Desk",
                        ],
                      }),
                      y.jsxs("span", {
                        className: "text-[10px] text-slate-500 font-mono",
                        children: [
                          "Cash: $",
                          c.cashBalance.toLocaleString(void 0, {
                            maximumFractionDigits: 0,
                          }),
                        ],
                      }),
                    ],
                  }),
                  y.jsxs("form", {
                    onSubmit: rf,
                    className: "space-y-3",
                    children: [
                      y.jsxs("div", {
                        className: "grid grid-cols-2 gap-2",
                        children: [
                          y.jsxs("div", {
                            className:
                              "bg-slate-950 rounded border border-slate-800 p-0.5 flex",
                            children: [
                              y.jsx("button", {
                                type: "button",
                                onClick: () => oi("WTI"),
                                className: `flex-1 text-[11px] py-1 rounded font-semibold transition ${Pr === "WTI" ? "bg-slate-800 text-slate-100 border border-slate-705" : "text-slate-400"}`,
                                children: "WTI",
                              }),
                              y.jsx("button", {
                                type: "button",
                                onClick: () => oi("Brent"),
                                className: `flex-1 text-[11px] py-1 rounded font-semibold transition ${Pr === "Brent" ? "bg-slate-800 text-slate-100 border border-slate-705" : "text-slate-400"}`,
                                children: "BRENT",
                              }),
                            ],
                          }),
                          y.jsxs("div", {
                            className:
                              "bg-slate-950 rounded border border-slate-800 p-0.5 flex",
                            children: [
                              y.jsx("button", {
                                type: "button",
                                onClick: () => Vs("LONG"),
                                className: `flex-1 text-[11px] py-1 rounded font-bold transition ${Fn === "LONG" ? "bg-emerald-500/10 text-emerald-400 border border-emerald-500/30 font-extrabold" : "text-slate-400"}`,
                                children: "LONG",
                              }),
                              y.jsx("button", {
                                type: "button",
                                onClick: () => Vs("SHORT"),
                                className: `flex-1 text-[11px] py-1 rounded font-bold transition ${Fn === "SHORT" ? "bg-red-500/10 text-red-500 border border-red-500/30" : "text-slate-400"}`,
                                children: "SHORT",
                              }),
                            ],
                          }),
                        ],
                      }),
                      y.jsxs("div", {
                        className: "grid grid-cols-2 gap-2",
                        children: [
                          y.jsxs("div", {
                            children: [
                              y.jsx("label", {
                                className:
                                  "text-[9px] text-slate-500 uppercase font-mono tracking-wider block mb-1",
                                children: "Contract volume (bbl)",
                              }),
                              y.jsx("div", {
                                className:
                                  "relative bg-slate-950 border border-slate-800 rounded p-1 flex items-center justify-between",
                                children: y.jsx("input", {
                                  type: "number",
                                  step: "5000",
                                  min: "5000",
                                  max: "1000000",
                                  value: Oa,
                                  onChange: (D) =>
                                    Zc(parseInt(D.target.value) || 0),
                                  className:
                                    "bg-transparent text-xs text-slate-200 border-none focus:outline-none w-full font-mono pl-1",
                                }),
                              }),
                            ],
                          }),
                          y.jsxs("div", {
                            children: [
                              y.jsxs("label", {
                                className:
                                  "text-[9px] text-slate-500 uppercase font-mono tracking-wider block mb-1",
                                children: ["Margin Leverage (", Yr, "x)"],
                              }),
                              y.jsx("div", {
                                className: "flex items-center gap-2 mt-1",
                                children: y.jsx("input", {
                                  type: "range",
                                  min: "1",
                                  max: "50",
                                  value: Yr,
                                  onChange: (D) => Ws(parseInt(D.target.value)),
                                  className:
                                    "w-full select-none cursor-pointer accent-amber-500 h-1 bg-slate-800 rounded-lg outline-none",
                                }),
                              }),
                            ],
                          }),
                        ],
                      }),
                      y.jsxs("div", {
                        className: "grid grid-cols-2 gap-2",
                        children: [
                          y.jsxs("div", {
                            children: [
                              y.jsx("label", {
                                className:
                                  "text-[9px] text-slate-400 block font-mono",
                                children: "STOP LOSS PRICE",
                              }),
                              y.jsx("input", {
                                type: "number",
                                step: "0.05",
                                placeholder: `e.g. ${Fn === "LONG" ? (c.wtiPrice - 1.5).toFixed(2) : (c.wtiPrice + 1.5).toFixed(2)}`,
                                value: go,
                                onChange: (D) => Xs(D.target.value),
                                className:
                                  "w-full bg-slate-950 border border-slate-800 rounded p-1 text-center font-mono text-xs focus:outline-none",
                              }),
                            ],
                          }),
                          y.jsxs("div", {
                            children: [
                              y.jsx("label", {
                                className:
                                  "text-[9px] text-slate-400 block font-mono",
                                children: "TAKE PROFIT PRICE",
                              }),
                              y.jsx("input", {
                                type: "number",
                                step: "0.05",
                                placeholder: `e.g. ${Fn === "LONG" ? (c.wtiPrice + 3).toFixed(2) : (c.wtiPrice - 3).toFixed(2)}`,
                                value: lr,
                                onChange: (D) => Dt(D.target.value),
                                className:
                                  "w-full bg-slate-950 border border-slate-800 rounded p-1 text-center font-mono text-xs focus:outline-none",
                              }),
                            ],
                          }),
                        ],
                      }),
                      y.jsxs("div", {
                        className:
                          "bg-slate-950 p-2 border border-slate-850 rounded text-[10px] font-mono leading-relaxed text-slate-400",
                        children: [
                          y.jsxs("div", {
                            className: "flex justify-between",
                            children: [
                              y.jsx("span", { children: "Nominal Capital:" }),
                              " ",
                              y.jsxs("span", {
                                className: "text-slate-200",
                                children: [
                                  "$",
                                  (
                                    Oa *
                                    (Pr === "WTI" ? c.wtiPrice : c.brentPrice)
                                  ).toLocaleString(void 0, {
                                    maximumFractionDigits: 0,
                                  }),
                                ],
                              }),
                            ],
                          }),
                          y.jsxs("div", {
                            className: "flex justify-between",
                            children: [
                              y.jsx("span", { children: "Margin Needed:" }),
                              " ",
                              y.jsxs("span", {
                                className: "text-amber-500 font-bold",
                                children: [
                                  "$",
                                  (
                                    (Oa *
                                      (Pr === "WTI"
                                        ? c.wtiPrice
                                        : c.brentPrice)) /
                                    Yr
                                  ).toLocaleString(void 0, {
                                    maximumFractionDigits: 0,
                                  }),
                                ],
                              }),
                            ],
                          }),
                        ],
                      }),
                      y.jsxs("button", {
                        type: "submit",
                        className:
                          "w-full py-2 bg-gradient-to-r from-emerald-600 to-teal-500 hover:from-emerald-500 hover:to-teal-400 text-slate-950 text-xs font-bold uppercase rounded shadow-lg shadow-emerald-500/10 cursor-pointer",
                        children: ["Place ", Fn, " Market Order"],
                      }),
                    ],
                  }),
                ],
              }),
              y.jsxs("div", {
                className:
                  "bg-slate-900 border border-slate-800 rounded-lg p-4 shadow-xl flex-1 flex flex-col min-h-[180px]",
                children: [
                  y.jsxs("h3", {
                    className:
                      "text-xs font-semibold tracking-wider text-slate-400 uppercase flex items-center justify-between mb-3 border-b border-slate-800 pb-2",
                    children: [
                      y.jsxs("span", {
                        className: "flex items-center gap-1.5",
                        children: [
                          y.jsx(Bv, {
                            className: "w-3.5 h-3.5 text-slate-300",
                          }),
                          " Active Desk Positions",
                        ],
                      }),
                      y.jsxs("span", {
                        className: "text-[10px] text-slate-500 font-mono",
                        children: ["Count: ", un.length],
                      }),
                    ],
                  }),
                  y.jsx("div", {
                    className:
                      "flex-1 overflow-y-auto space-y-2 pr-1 font-mono text-[11px] max-h-[160px]",
                    children:
                      un.length === 0
                        ? y.jsx("div", {
                            className:
                              "text-center py-6 text-slate-500 text-xs",
                            children:
                              "No active trade positions. Use Trade Desk execution triggers.",
                          })
                        : un.map((D) => {
                            const B =
                                D.symbol === "WTI" ? c.wtiPrice : c.brentPrice,
                              ne = B - D.entryPrice,
                              ae = D.side === "LONG" ? 1 : -1,
                              me = ne * D.sizeBarrels * ae;
                            return y.jsxs(
                              "div",
                              {
                                className:
                                  "p-2 bg-slate-950 rounded border border-slate-850 flex flex-col gap-1 text-left relative overflow-hidden",
                                children: [
                                  y.jsx("div", {
                                    className:
                                      "absolute top-0 right-0 w-1.5 h-full bg-slate-700 pointer-events-none",
                                  }),
                                  y.jsxs("div", {
                                    className:
                                      "flex justify-between items-center text-[10px]",
                                    children: [
                                      y.jsxs("div", {
                                        children: [
                                          y.jsx("span", {
                                            className: `font-bold mr-1 ${D.side === "LONG" ? "text-emerald-400" : "text-red-400"}`,
                                            children: D.side,
                                          }),
                                          y.jsxs("span", {
                                            className:
                                              "text-slate-100 font-bold",
                                            children: [
                                              D.sizeBarrels.toLocaleString(),
                                              " bbl WTI",
                                            ],
                                          }),
                                        ],
                                      }),
                                      y.jsx("button", {
                                        onClick: () => Bm(D.id),
                                        className:
                                          "hover:text-red-400 text-slate-500 border-none bg-none p-0 cursor-pointer",
                                        title: "Close Position at Market Price",
                                        children: y.jsx(k4, {
                                          className: "w-3.5 h-3.5",
                                        }),
                                      }),
                                    ],
                                  }),
                                  y.jsxs("div", {
                                    className:
                                      "flex justify-between text-[10px] text-slate-500",
                                    children: [
                                      y.jsxs("span", {
                                        children: [
                                          "Entry: $",
                                          D.entryPrice.toFixed(2),
                                          " → $",
                                          B.toFixed(2),
                                        ],
                                      }),
                                      D.stopLoss &&
                                        y.jsxs("span", {
                                          className: "text-red-400/80",
                                          children: [
                                            "SL: ",
                                            D.stopLoss.toFixed(2),
                                          ],
                                        }),
                                    ],
                                  }),
                                  y.jsxs("div", {
                                    className:
                                      "flex justify-between items-center mt-1 pt-1 border-t border-slate-850",
                                    children: [
                                      y.jsxs("span", {
                                        className:
                                          "text-[9px] text-slate-500 font-mono",
                                        children: ["Lev: ", D.leverage, "x"],
                                      }),
                                      y.jsxs("span", {
                                        className: `font-bold text-xs ${me >= 0 ? "text-emerald-400" : "text-red-400"}`,
                                        children: [
                                          me >= 0 ? "+" : "",
                                          "$",
                                          me.toLocaleString(void 0, {
                                            minimumFractionDigits: 2,
                                            maximumFractionDigits: 2,
                                          }),
                                        ],
                                      }),
                                    ],
                                  }),
                                ],
                              },
                              D.id,
                            );
                          }),
                  }),
                  y.jsxs("div", {
                    className: "mt-3.5 pt-3.5 border-t border-slate-800",
                    children: [
                      y.jsxs("div", {
                        className:
                          "flex justify-between items-center text-[10px] mb-1 font-mono",
                        children: [
                          y.jsxs("span", {
                            className: "text-slate-400 flex items-center gap-1",
                            children: [
                              y.jsx(kS, { className: "w-3 h-3 text-red-400" }),
                              " Desk Value-At-Risk (99% VaR)",
                            ],
                          }),
                          y.jsxs("span", {
                            className: `${cn ? "text-red-400 animate-pulse font-bold" : "text-slate-300"}`,
                            children: [
                              "$",
                              c.valueAtRisk99.toLocaleString(),
                              " / ",
                              y.jsxs("span", {
                                className: "text-slate-500",
                                children: ["$", kt.toLocaleString(), " limit"],
                              }),
                            ],
                          }),
                        ],
                      }),
                      y.jsx("div", {
                        className:
                          "h-2 w-full bg-slate-950 rounded-full overflow-hidden flex font-mono",
                        children: y.jsx("div", {
                          className: `h-full transition-all duration-500 ${cn ? "bg-gradient-to-r from-red-600 to-amber-500 animate-pulse" : "bg-gradient-to-r from-emerald-400 to-amber-500"}`,
                          style: {
                            width: `${Math.min(100, (c.valueAtRisk99 / kt) * 100)}%`,
                          },
                        }),
                      }),
                      y.jsxs("div", {
                        className:
                          "mt-2.5 flex items-center justify-between text-[9px] font-mono text-slate-500",
                        children: [
                          y.jsx("span", {
                            children: "Set risk alarm threshold triggers:",
                          }),
                          y.jsx("input", {
                            type: "number",
                            step: "50000",
                            value: kt,
                            onChange: (D) =>
                              si(parseInt(D.target.value) || 2e5),
                            className:
                              "bg-slate-950 border border-slate-800 text-slate-300 text-[10px] rounded px-1.5 py-0.5 max-w-[85px] font-numeric text-center focus:outline-none",
                          }),
                        ],
                      }),
                    ],
                  }),
                ],
              }),
            ],
          }),
          y.jsxs("div", {
            className:
              "xl:col-span-12 grid grid-cols-1 xl:grid-cols-3 gap-4 mt-2",
            children: [
              y.jsx(jY, {
                wtiPrice: c.wtiPrice,
                brentPrice: c.brentPrice,
                alerts: sl,
                onAddAlert: Rt,
                onToggleAlert: ef,
                onDeleteAlert: tf,
                newsAlertEnabled: ja,
                setNewsAlertEnabled: ci,
                newsShiftThreshold: fi,
                setNewsShiftThreshold: di,
              }),
              y.jsx(SY, { ticks: l, isBackwardation: ii }),
              y.jsx(OY, { vessels: ol, onTriggerNotification: Ke }),
            ],
          }),
        ],
      }),
      y.jsxs("footer", {
        className:
          "bg-slate-900/90 border-t border-slate-800 px-4 py-1.5 flex items-center justify-between text-[10px] font-mono text-slate-500 z-10",
        children: [
          y.jsxs("div", {
            className: "flex items-center gap-4",
            children: [
              y.jsxs("span", {
                className: "flex items-center gap-1 text-emerald-400",
                children: [
                  y.jsx("span", {
                    className: "w-1.5 h-1.5 bg-emerald-400 rounded-full",
                  }),
                  "REFINITIV EIKON ACTIVE CONNECT",
                ],
              }),
              y.jsxs("span", {
                children: [
                  "BRENT/WTI ARBITRAGE: $",
                  (c.brentPrice - c.wtiPrice).toFixed(2),
                  "/bbl",
                ],
              }),
              y.jsxs("span", {
                children: [
                  "TOTAL VOL: ",
                  l.length > 0 ? l[l.length - 1].volume.toLocaleString() : "",
                  " Lots",
                ],
              }),
            ],
          }),
          y.jsx("div", {
            children: y.jsx("span", {
              children: "SECURE SECRETS INJECTED · SANDBOX PORT 3000",
            }),
          }),
        ],
      }),
    ],
  });
}
