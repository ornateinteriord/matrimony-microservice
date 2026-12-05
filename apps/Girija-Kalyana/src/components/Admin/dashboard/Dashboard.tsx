import React, { useEffect } from "react";
import { FaUsers, FaUserShield, FaImage, FaBell } from "react-icons/fa";
import { MdCurrencyRupee } from "react-icons/md";
import { Link } from "react-router-dom";
import "./dashboard.scss";
import { getAllUserCounts } from "../../api/Admin";
import { toast } from "react-toastify";
import { LoadingTextSpinner } from "../../../utils/common";

const DashboardCard = ({
  count,
  label,
  icon,
  link,
}: {
  count: string | number;
  label: string;
  icon: React.ReactNode;
  link?: string;
}) => {
  return (
    <div className="main-div-card">
      <div className="left-div">
        <div className="heading-div">
          <h1>{count}</h1>
          <p>{label}</p>
        </div>
        <div className="right-div">{icon}</div>
      </div>
      <div className="view-all-div">
        <Link to={link || "#"}>View Details →</Link>
      </div>
    </div>
  );
};

const Dashboard = () => {
  const { data: usersObj = {}, isFetching: isLoading, isError, error } = getAllUserCounts();

  useEffect(() => {
    if (isError && error) {
      toast.error((error as Error).message);
    }
  }, [isError, error]);

  const iconStyle = { fontSize: "28px", color: "#FAF6F0" };

  const stats = [
    { count: usersObj?.freeUser ?? 0, label: "Free Users", icon: <FaUsers style={iconStyle} />, link: "/admin/user-table" },
    { count: usersObj?.silverUser ?? 0, label: "Silver Users", icon: <FaUsers style={iconStyle} />, link: "/admin/user-table" },
    { count: usersObj?.premiumUser ?? 0, label: "Premium Users", icon: <FaUsers style={iconStyle} />, link: "/admin/user-table" },
    { count: usersObj?.totalPaidUsers ?? 0, label: "Total Paid Users", icon: <FaUserShield style={iconStyle} />, link: "/admin/onlinetransaction" },
    { count: usersObj?.assistancePending ?? 0, label: "Assistance Pending", icon: <FaUsers style={iconStyle} />, link: "/admin/pendingdata" },
    { count: usersObj?.assistanceSuccess ?? 0, label: "Assistance Success", icon: <FaUsers style={iconStyle} />, link: "/admin/successdata" },
    { count: `₹${Number(usersObj?.paidReceiptsTotal ?? 0).toLocaleString("en-IN")}`, label: "Paid User Receipts", icon: <MdCurrencyRupee style={iconStyle} />, link: "/admin/onlinetransaction" },
    { count: `₹${Number(usersObj?.assistanceReceiptsTotal ?? 0).toLocaleString("en-IN")}`, label: "Assistance Receipts", icon: <MdCurrencyRupee style={iconStyle} />, link: "/admin/assistance" },
    { count: `₹${Number(usersObj?.totalOnlineReceipts ?? 0).toLocaleString("en-IN")}`, label: "Total Online Receipts", icon: <MdCurrencyRupee style={iconStyle} />, link: "/admin/onlinetransaction" },
    { count: usersObj?.pendingImageVerificationsCount ?? 0, label: "Pending Photo Reviews", icon: <FaImage style={iconStyle} />, link: "/admin/imageverify" },
    { count: usersObj?.pendingTransactionsCount ?? 0, label: "Pending Transactions", icon: <MdCurrencyRupee style={iconStyle} />, link: "/admin/onlinetransaction" },
    { count: usersObj?.unreadNotificationsCount ?? 0, label: "Unread Notifications", icon: <FaBell style={iconStyle} />, link: "/admin/notification" },
  ];

  return (
    <div className="dashboard-content-main">
      <div className="dashboard-header-banner">
        <h2>Executive Overview</h2>
        <p>Live member counts, verification queues, and verified transaction summaries.</p>
      </div>

      {isLoading ? (
        <div className="dashboard-loading-wrapper">
          <LoadingTextSpinner />
        </div>
      ) : (
        <div className="card-div">
          {stats.map((stat, index) => (
            <DashboardCard
              key={index}
              count={stat.count}
              label={stat.label}
              icon={stat.icon}
              link={stat.link}
            />
          ))}
        </div>
      )}
    </div>
  );
};

export default Dashboard;
