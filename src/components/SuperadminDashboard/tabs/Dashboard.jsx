import React, { useEffect, useMemo, useState } from 'react';
import { Card, Row, Col, Statistic, Spin, Typography, Divider, Empty, Button } from 'antd';
import {
  UserOutlined,
  BankOutlined,
  SolutionOutlined,
  TeamOutlined,
  ReloadOutlined
} from '@ant-design/icons';
import { useDispatch, useSelector } from 'react-redux';
import { fetchAllJobSeekers } from '../../../redux/JobseekerProfiles/JobseekerProfileSlice';
import { fetchEmployerAllpprofile } from '../../../redux/companyProfiles/EmployerProfileSlice';
import { fetchCollegeAllpprofile } from '../../../redux/collegeProfiles/CollegeProfileSlice';
import { fetchAgencyAllpprofile } from '../../../redux/agencyProfiles/AgencyProfileSlice';
import ReactECharts from 'echarts-for-react';
const API_BASE = "https://api.gajananskilltech.com/api/auth";
const USERS_API = `${API_BASE}/all`;
const { Text } = Typography;

// Helper to group counts per month for chart
function groupByMonth(data, dateField = "createdAt") {
  if (!Array.isArray(data)) return {};
  return data.reduce((acc, obj) => {
    if (!obj[dateField]) return acc;
    const d = new Date(obj[dateField]);
    if (isNaN(d)) return acc;
    const key = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}`;
    acc[key] = (acc[key] || 0) + 1;
    return acc;
  }, {});
}
function mergeMonths(...series) {
  const allMonths = new Set();
  series.forEach(s => Object.keys(s).forEach(m => allMonths.add(m)));
  return Array.from(allMonths).sort();
}

const cards = [
  {
    title: "Job Seekers",
    color: "from-[#3a6df0] to-[#32d5e3]",
    icon: <UserOutlined />,
    dataKey: "jobSeekers"
  },
  {
    title: "Employers",
    color: "from-[#e43ae3] to-[#fa8b8d]",
    icon: <TeamOutlined />,
    dataKey: "employerprofiles"
  },
  {
    title: "Colleges",
    color: "from-[#ffe259] to-[#ffa751]",
    icon: <BankOutlined />,
    dataKey: "collegeprofiles"
  },
  {
    title: "Agencies",
    color: "from-[#38ae46] to-[#aee892]",
    icon: <SolutionOutlined />,
    dataKey: "agencyprofiles"
  },
];

const chartColors = ["#3a6df0", "#e43ae3", "#ffa751", "#38ae46"];

const Dashboard = () => {
  const dispatch = useDispatch();
  // Users state
  const [users, setUsers] = useState([]);
  const { allProfiles: jobSeekers, loading: loadingJobSeekers, error: errorJobSeekers } = useSelector((state) => state.jobSeekerProfile);
  const { employerprofiles, loading: loadingEmployers, error: errorEmployers } = useSelector((state) => state.employerProfile);
  const { collegeprofiles, loading: loadingColleges, error: errorColleges } = useSelector((state) => state.collegeProfile);
  const { agencyprofiles, loading: loadingAgencies, error: errorAgencies } = useSelector((state) => state.agencyProfile);

  useEffect(() => {
    dispatch(fetchAllJobSeekers());
    dispatch(fetchEmployerAllpprofile());
    dispatch(fetchCollegeAllpprofile());
    dispatch(fetchAgencyAllpprofile());
  }, [dispatch]);

  const loading = loadingJobSeekers || loadingEmployers || loadingColleges || loadingAgencies;

  // Totals
  const totalJobSeekers = jobSeekers?.length || 0;
  const totalEmployers = employerprofiles?.length || 0;
  const totalColleges = collegeprofiles?.length || 0;
  const totalAgencies = agencyprofiles?.length || 0;

  // Chart Data
  const seekersByMonth = groupByMonth(jobSeekers);
  const employersByMonth = groupByMonth(employerprofiles);
  const collegesByMonth = groupByMonth(collegeprofiles);
  const agenciesByMonth = groupByMonth(agencyprofiles);

  const months = mergeMonths(seekersByMonth, employersByMonth, collegesByMonth, agenciesByMonth);

  // Memoized chart option to boost performance
  const chartOption = useMemo(() => ({
    backgroundColor: 'rgba(255,255,255,0.2)',
    tooltip: { trigger: 'axis' },
    legend: { data: cards.map(c => c.title), top: 12, icon: 'circle', textStyle: { fontSize: 14 } },
    grid: { left: 32, right: 12, bottom: 32, top: 60 },
    xAxis: {
      type: 'category',
      data: months,
      axisTick: { alignWithLabel: true },
      axisLabel: { color: '#222', fontWeight: 500 }
    },
    yAxis: { type: 'value', minInterval: 1, axisLabel: { color: '#222' } },
    series: [
      {
        name: 'Job Seekers',
        data: months.map(m => seekersByMonth[m] || 0),
        type: 'bar',
        barWidth: 22,
        itemStyle: { borderRadius: [6, 6, 0, 0], shadowColor: '#2a79f7', shadowBlur: 8 },
        emphasis: { itemStyle: { shadowBlur: 12 } }
      },
      {
        name: 'Employers',
        data: months.map(m => employersByMonth[m] || 0),
        type: 'bar',
        barWidth: 22,
        itemStyle: { borderRadius: [6, 6, 0, 0], shadowColor: '#cf26b6', shadowBlur: 8 },
      },
      {
        name: 'Colleges',
        data: months.map(m => collegesByMonth[m] || 0),
        type: 'bar',
        barWidth: 22,
        itemStyle: { borderRadius: [6, 6, 0, 0], shadowColor: '#e9a017', shadowBlur: 8 },
      },
      {
        name: 'Agencies',
        data: months.map(m => agenciesByMonth[m] || 0),
        type: 'bar',
        barWidth: 22,
        itemStyle: { borderRadius: [6, 6, 0, 0], shadowColor: '#38ae46', shadowBlur: 8 },
      }
    ],
    color: chartColors,
    animationEasing: 'elasticOut',
    animationDelay: idx => idx * 60,
  }), [months, seekersByMonth, employersByMonth, collegesByMonth, agenciesByMonth]);




  // Fetch users
  const fetchUsers = async () => {
    // setLoadingUsers(true);
    try {
      const res = await axios.get(USERS_API);
      console.log(res,"res")
      setUsers(res.data?.users || res.data || []);
    } catch (err) {
      setUsers([]);
    }
    // setLoadingUsers(false);
  };
   // Fetch all users on mount
  useEffect(() => {
    fetchUsers();
  }, []);

  // Glassmorphism style for cards
  const glassCard =
    "relative group overflow-hidden bg-white bg-opacity-20 backdrop-blur-xl border border-white/20 shadow-lg hover:shadow-[0_6px_48px_0_rgba(60,60,60,0.18)] transition duration-300 rounded-3xl p-0";

  // Animated gradient border for cards
  const gradientBorder =
    "before:absolute before:inset-0 before:rounded-3xl before:bg-gradient-to-br before:opacity-80 before:z-[-1] before:scale-105";

  // Animated scale/glow on hover
  const interactiveEffect =
    "hover:scale-[1.04] hover:shadow-[0_4px_36px_0_rgba(68,193,255,0.24)] focus:scale-[1.02] transition-transform duration-200";

  // Responsive grid for stats cards
  const gridClass =
    "grid grid-cols-1 sm:grid-cols-2 md:grid-cols-4 gap-6 mb-10";

  // For AntD Statistic icon size
  const iconStyle = { fontSize: 34, filter: "drop-shadow(0 2px 6px rgba(30,80,190,0.15))" };

  // Empty state
  if (!loading && totalJobSeekers + totalEmployers + totalColleges + totalAgencies === 0) {
    return (
      <div className="flex flex-col items-center justify-center min-h-[300px]">
        <Empty description="No data found yet." />
        <Button
          onClick={() => {
            dispatch(fetchAllJobSeekers());
            dispatch(fetchEmployerAllpprofile());
            dispatch(fetchCollegeAllpprofile());
            dispatch(fetchAgencyAllpprofile());
          }}
          icon={<ReloadOutlined />}
          className="mt-4"
        >
          Refresh Data
        </Button>
      </div>
    );
  }
// console.log(users)
  return (
    <div className="min-h-screen py-6 px-2 md:px-8 bg-gray-300">
      {loading ? (
        <Spin size="large" className="my-32 flex justify-center" />
      ) : (
        <>
          {/* Top Statistics - 3D/Glass Cards */}
          <div className={gridClass}>
            {cards.map((card, i) => (
              <div key={card.title} className={`${glassCard} ${gradientBorder} ${interactiveEffect} before:${card.color}`}>
                <Card bordered={false} className="bg-transparent text-center min-h-[180px] flex flex-col justify-center items-center">
                  <div className={`flex justify-center items-center mb-3`}>
                    <span className={`p-3 rounded-full shadow-lg bg-gradient-to-tr ${card.color}`}>
                      {React.cloneElement(card.icon, { style: iconStyle })}
                    </span>
                  </div>
                  <Statistic
                    title={
                      <Text strong style={{ fontSize: 16, letterSpacing: 1, color: '#21263a' }}>
                        {card.title}
                      </Text>
                    }
                    value={
                      card.dataKey === 'jobSeekers'
                        ? totalJobSeekers
                        : card.dataKey === 'employerprofiles'
                          ? totalEmployers
                          : card.dataKey === 'collegeprofiles'
                            ? totalColleges
                            : totalAgencies
                    }
                    valueStyle={{
                      fontSize: 30,
                      fontWeight: 700,
                      color: 'inherit',
                      textShadow: '0 4px 18px rgba(60,60,60,0.11)'
                    }}
                  />
                </Card>
              </div>
            ))}
          </div>

          <Divider className="!border-[#d4e8fa] !my-6" />

          {/* Responsive Chart - 3D */}
          <div className="w-full flex flex-row items-center">
            <div className="w-full bg-white/40 backdrop-blur-2xl rounded-3xl shadow-2xl p-2 md:p-6 mt-4 border border-white/30">
              <h2 className="text-center font-bold text-[22px] md:text-2xl tracking-tight mb-2 bg-gradient-to-r from-[#3a6df0] via-[#e43ae3] to-[#38ae46] bg-clip-text text-transparent drop-shadow">
                Registration Growth by Month
              </h2>
              <ReactECharts
                option={chartOption}
                style={{ height: 340, width: "100%" }}
                theme="light"
              />
            </div>

            {/* <div className="m-2 w-full p-4 h-1/2 border-2 border-gray-300 rounded-lg shadow-md bg-white">
              <h2 className="text-lg font-semibold mb-2">Card Title</h2>
              <p className="text-gray-600 mb-4">
                This is a simple card component. You can put any content here — text, buttons, or images.
              </p>
              <button className="px-4 py-2 bg-blue-500 text-white rounded hover:bg-blue-600">
                Learn More
              </button>
            </div> */}

          </div>
        </>
      )}
    </div>
  );
};

export default Dashboard;
