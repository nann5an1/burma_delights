const myanmarTime = (isoLocal: string) => new Date(`${isoLocal}+06:30`);
export const FESTIVALS = {
  thingyan: { name: "Thingyan", from: myanmarTime("2027-04-13T00:00:00"), to: myanmarTime("2027-04-17T23:59:59") },
  tabodwe: { name: "Tabodwe", from: myanmarTime("2027-02-19T00:00:00"), to: myanmarTime("2027-02-21T23:59:59") },
};
