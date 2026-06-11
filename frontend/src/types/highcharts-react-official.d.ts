declare module 'highcharts-react-official' {
  import * as React from 'react';
  import * as Highcharts from 'highcharts';

  export interface HighchartsReactProps {
    highcharts: typeof Highcharts;
    options: Highcharts.Options;
    constructorType?: string;
    immutable?: boolean;
    containerProps?: React.HTMLAttributes<HTMLDivElement>;
    callback?: (chart: Highcharts.Chart) => void;
    allowChartUpdate?: boolean;
    updateArgs?: [boolean, boolean, Highcharts.AnimationOptionsObject];
    children?: React.ReactNode;
  }

  const HighchartsReact: React.FC<HighchartsReactProps>;
  export { HighchartsReact };
}