export type Company = {
  symbol: string;
  name: string;
};

export type Dividend = {
  symbol: string;
  dividendPerShare: number;
  exDate: string;
  paymentDate: string;
};

export type Holding = {
  symbol: string;
  shares: number;
};
