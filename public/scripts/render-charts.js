
const colors = ['#06BEA8', '#ffc800', '#6495ED', '#f34e4e', '#9FE2BF', '#5fd0f3'];

let date = new Date();
let months = []
// generate array with the past 12 months
for (let i=1; i<=12; i++)
{
    let m = date.toLocaleString('default', { month: 'short' })
    months.push(m)
    date= new Date(date.setMonth(date.getMonth() -1))
}

const renderBarChart =(crx) =>{// Column with labels
    let dt=$(crx).data('yaxis')
    let ct=$(crx).data('chart-title')
    // configure chart options
    let options = {
        chart: {
            height: '150px',
            type: 'bar',
            toolbar: {
                show: false,
            }
        },
        plotOptions: {
            bar: {
                dataLabels: {
                    position: 'top', // top, center, bottom
                },
            }
        },
        dataLabels: {
            enabled: true,
            formatter: function (val) {
                return val// + "km";
            },
            offsetY: -20,
            style: {
                fontSize: '12px',
                colors: colors
            }
        },
        series: [{
            name: 'Hikes',
            data: dt
        }],
        colors: colors,
        grid: {
            borderColor: '#f1f1f1',
        },
        xaxis: {
            categories: months.reverse(), /* past 12 months of activity where the current month is the last one */
            position: 'bottom',
            labels: {
                offsetY: -4,

            },
            axisBorder: {
                show: false
            },
            axisTicks: {
                show: false
            },
            crosshairs: {
                fill: {
                    type: 'gradient',
                    gradient: {
                        colorFrom: '#D8E3F0',
                        colorTo: '#BED1E6',
                        stops: [0, 100],
                        opacityFrom: 0.4,
                        opacityTo: 0.5,
                    }
                }
            },
            tooltip: {
                enabled: true,
                offsetY: -35,

            },
            title: {
                text: ct
            }
        },
        fill: {
            gradient: {
                shade: 'light',
                type: "horizontal",
                shadeIntensity: 0.25,
                gradientToColors: undefined,
                inverseColors: true,
                opacityFrom: 1,
                opacityTo: 1,
                stops: [50, 0, 100, 100]
            },
        },
        yaxis: {
            axisBorder: {
                show: false
            },
            axisTicks: {
                show: false,
            },
            labels: {
                show: false,
                formatter: function (val) {
                    return val + "km";
                }
            }
        },
        title: {
            text: '',
            floating: true,
            offsetY: 320,
            align: 'center',
            style: {
                fontWeight: 500,
                color: '#444'
            }
        },
    }

    let chart = new ApexCharts(
        document.querySelector(crx),
        options
    );

    chart.render();
}

renderBarChart("#completedHikesChart")