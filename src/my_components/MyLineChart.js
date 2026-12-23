import React, { useMemo } from 'react';
import { Box, CircularProgress, Typography } from '@material-ui/core';
import Chart from 'react-apexcharts';
import { MAX_CHART_POINTS } from './chartUtils';

// Per-point stroke colours make ApexCharts build a gradient with one stop per
// point, which becomes very slow on long series. Only use them when short.
const MAX_COLORED_POINTS = 150;

function sampleSeries(date, profit, inflationSeries) {
  const length = date.length;
  if (length <= MAX_CHART_POINTS) {
    return { date, profit, inflationSeries };
  }

  const stride = Math.ceil(length / MAX_CHART_POINTS);
  const indexes = [];
  for (let i = 0; i < length; i += stride) indexes.push(i);
  if (indexes[indexes.length - 1] !== length - 1) indexes.push(length - 1);

  return {
    date: indexes.map((i) => date[i]),
    profit: indexes.map((i) => profit[i]),
    inflationSeries:
      Array.isArray(inflationSeries) && inflationSeries.length === length
        ? indexes.map((i) => inflationSeries[i])
        : [],
  };
}

function MyLineChart(props) {
  const {
    date,
    profit,
    inflationSeries,
    inflationAdjusted,
    isAbsolute,
    option,
    loading,
  } = props;

  const sampled = useMemo(
    () => sampleSeries(date || [], profit || [], inflationSeries),
    [date, profit, inflationSeries]
  );

  const chartDates = sampled.date;
  const chartProfit = sampled.profit;
  const chartInflation = sampled.inflationSeries;

  const showInflationOverlay =
    inflationAdjusted &&
    Array.isArray(chartInflation) &&
    chartInflation.length === chartDates.length &&
    chartDates.length > 0;

  const series = useMemo(() => {
    const strokeColors =
      chartProfit.length > 0 && chartProfit.length <= MAX_COLORED_POINTS
        ? chartProfit.map((value) => (value > 0 ? '#00FF00' : '#FF0000'))
        : '#22c55e';

    const profitSeries = {
      name: 'Profit',
      data: chartProfit,
      type: 'line',
      fill: {
        type: 'gradient',
        gradient: {
          shadeIntensity: 1,
          opacityFrom: 0.7,
          opacityTo: 0.9,
          stops: [0, 90, 100],
        },
      },
      stroke: {
        curve: 'smooth',
        colors: strokeColors,
        width: 2,
        dashArray: 0,
      },
      background: {
        enabled: true,
        opacity: 0.1,
        color: function ({ value }) {
          if (value > 0) {
            return '#00FF00';
          } else if (value < 0) {
            return '#FF0000';
          } else {
            return '#000000';
          }
        },
      },
    };

    const result = [profitSeries];
    if (showInflationOverlay) {
      result.push({
        name: 'Inflation % Change',
        data: chartInflation,
        type: 'line',
      });
    }
    return result;
  }, [chartProfit, chartInflation, showInflationOverlay]);

  const options = useMemo(() => {
    const yAxisConfig =
      showInflationOverlay && isAbsolute
        ? [
            {
              title: { text: 'Portfolio' },
              labels: {
                formatter: (value) => value.toFixed(2),
              },
            },
            {
              opposite: true,
              title: { text: 'Inflation %' },
              labels: {
                formatter: (value) => value.toFixed(2) + '%',
              },
            },
          ]
        : {
            labels: {
              formatter: (value) =>
                isAbsolute ? value.toFixed(2) : value.toFixed(2) + '%',
            },
          };

    return {
      chart: {
        id: 'basic-line',
        toolbar: { show: false },
        zoom: { enabled: false },
        animations: { enabled: false },
      },
      markers: { size: 0, strokeWidth: 0, hover: { size: 4 } },
      colors: showInflationOverlay ? ['#22c55e', '#f59e0b'] : ['#22c55e'],
      title: {
        text: inflationAdjusted ? `${option} (Inflation Adjusted)` : option,
        align: 'center',
        style: {
          fontSize: '16px',
          fontWeight: 'bold',
          color: '#263238',
        },
      },
      xaxis: {
        categories: chartDates,
        tickAmount: 10,
        labels: {
          rotate: -45,
          trim: true,
        },
      },
      stroke: {
        curve: 'smooth',
        width: showInflationOverlay ? [3, 2] : [3],
        dashArray: showInflationOverlay ? [0, 6] : [0],
      },
      yaxis: yAxisConfig,
      legend: {
        show: showInflationOverlay,
        position: 'top',
      },
      tooltip: {
        shared: false,
        intersect: false,
        y: {
          formatter: (value, { seriesIndex }) => {
            if (showInflationOverlay && seriesIndex === 1) return value.toFixed(2) + '%';
            return isAbsolute ? value.toFixed(2) : value.toFixed(2) + '%';
          },
        },
      },
      fill: {
        type: 'solid',
      },
      dataLabels: {
        enabled: false,
      },
    };
  }, [chartDates, showInflationOverlay, isAbsolute, inflationAdjusted, option]);

  return (
    <Box className="performance-chart" position="relative">
      <Chart options={options} series={series} type="line" height={350} width="100%" />
      {loading && (
        <Box
          position="absolute"
          top={0}
          left={0}
          right={0}
          bottom={0}
          display="flex"
          alignItems="center"
          justifyContent="center"
          gridGap={10}
          bgcolor="rgba(255, 255, 255, 0.7)"
          borderRadius={12}
        >
          <CircularProgress size={20} thickness={5} />
          <Typography variant="body2" color="textSecondary">Updating chart...</Typography>
        </Box>
      )}
    </Box>
  );
}

export default React.memo(MyLineChart);
