import type React from 'react'
import { LineChart, Line, ResponsiveContainer, YAxis } from 'recharts'

interface GraphProps {
    data: number[]
    color?: string
}

const ServerGraph: React.FC<GraphProps> = ({ data, color = '#E5FF9C' }) => {
    const chartData = data.map((value, index) => ({
        name: index,
        value: value
    }));

    if (chartData.length === 0) {
        return <div style={{ color: '#444', fontSize: '12px', textAlign: 'center' }}>No data</div>;
    }

    return (
        <ResponsiveContainer width='100%' height={60}>
            <LineChart data={chartData} margin={{ top: 5, bottom: 5, left: 5, right: 5 }}>
                <Line
                    dataKey="value"
                    stroke={color}
                    strokeWidth={2}
                    dot={false}      
                    isAnimationActive={false}
                />
                {/* <YAxis hide domain={['dataMin - 5', 'dataMax + 5']} /> */}

                <YAxis hide domain={[0, 'dataMax + 10']} />
            </LineChart>
        </ResponsiveContainer>
    )
}

export default ServerGraph