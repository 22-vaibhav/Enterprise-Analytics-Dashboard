import { useEffect, useState } from "react";
import api from "../api/api";
import Loading from "../components/Loading";
import {
    Container,
    Typography,
    Table,
    TableHead,
    TableRow,
    TableCell,
    TableBody,
    Card,
    CardContent,
    Box,
    Chip,
    Paper,
    TableContainer,
    AppBar,
    Toolbar,
    Button,
} from "@mui/material";
import { History, ArrowBack } from "@mui/icons-material";
import { useNavigate } from "react-router-dom";

const AuditLogs = () => {
    const [logs, setLogs] = useState([]);
    const [loading, setLoading] = useState(true);
    const navigate = useNavigate();

    useEffect(() => {
        const fetchLogs = async () => {
            try {
                const res = await api.get("/orders/audit-logs");
                setLogs(res.data);
            } catch (err) {
                alert("Failed to load audit logs");
            } finally {
                setLoading(false);
            }
        };

        fetchLogs();
    }, []);

    if (loading) return <Loading text="Loading audit logs..." />;

    return (
        <Box sx={{ minHeight: "100vh", bgcolor: "#f5f7fa" }}>
            {/* Navbar */}
            <AppBar
                position="static"
                elevation={0}
                sx={{
                    background: "linear-gradient(135deg, #667eea 0%, #764ba2 100%)",
                }}
            >
                <Toolbar sx={{ py: 1 }}>
                    <History sx={{ mr: 2, fontSize: 28 }} />
                    <Typography variant="h5" sx={{ flexGrow: 1, fontWeight: 600 }}>
                        Audit Logs
                    </Typography>
                    <Button
                        color="inherit"
                        onClick={() => navigate("/analyst")}
                        startIcon={<ArrowBack />}
                        sx={{
                            textTransform: "none",
                            fontSize: "1rem",
                            px: 3,
                            borderRadius: 2,
                            "&:hover": {
                                bgcolor: "rgba(255, 255, 255, 0.1)",
                            },
                        }}
                    >
                        Back to Dashboard
                    </Button>
                </Toolbar>
            </AppBar>

            <Container maxWidth="xl" sx={{ mt: 4, mb: 4 }}>
                <Card
                    elevation={0}
                    sx={{
                        borderRadius: 3,
                        border: "1px solid #e0e6ed",
                    }}
                >
                    <CardContent sx={{ p: 4 }}>
                        <Box sx={{ mb: 3 }}>
                            <Typography variant="h5" fontWeight="600" gutterBottom>
                                System Activity Log
                            </Typography>
                            <Typography variant="body2" color="text.secondary">
                                Complete audit trail of all system actions
                            </Typography>
                        </Box>

                        <TableContainer
                            component={Paper}
                            elevation={0}
                            sx={{
                                borderRadius: 2,
                                border: "1px solid #e0e6ed",
                            }}
                        >
                            <Table>
                                <TableHead>
                                    <TableRow sx={{ bgcolor: "#f8f9fb" }}>
                                        <TableCell sx={{ fontWeight: 600, fontSize: "0.95rem" }}>
                                            User Email
                                        </TableCell>
                                        <TableCell sx={{ fontWeight: 600, fontSize: "0.95rem" }}>
                                            Role
                                        </TableCell>
                                        <TableCell sx={{ fontWeight: 600, fontSize: "0.95rem" }}>
                                            Action
                                        </TableCell>
                                        <TableCell sx={{ fontWeight: 600, fontSize: "0.95rem" }}>
                                            Service
                                        </TableCell>
                                        <TableCell sx={{ fontWeight: 600, fontSize: "0.95rem" }}>
                                            Timestamp
                                        </TableCell>
                                    </TableRow>
                                </TableHead>

                                <TableBody>
                                    {logs.length === 0 ? (
                                        <TableRow>
                                            <TableCell colSpan={5} align="center" sx={{ py: 4 }}>
                                                <Typography color="text.secondary">
                                                    No audit logs available
                                                </Typography>
                                            </TableCell>
                                        </TableRow>
                                    ) : (
                                        logs.map((log) => (
                                            <TableRow
                                                key={log._id}
                                                sx={{
                                                    "&:hover": {
                                                        bgcolor: "#f8f9fb",
                                                    },
                                                }}
                                            >
                                                <TableCell sx={{ fontWeight: 500 }}>
                                                    {log.userEmail}
                                                </TableCell>
                                                <TableCell>
                                                    <Chip
                                                        label={log.role}
                                                        size="small"
                                                        color={log.role === "ANALYST" ? "primary" : "default"}
                                                        sx={{
                                                            fontWeight: 500,
                                                            bgcolor:
                                                                log.role === "ANALYST" ? "#e8eaf6" : "#f5f5f5",
                                                            color: log.role === "ANALYST" ? "#667eea" : "#666",
                                                        }}
                                                    />
                                                </TableCell>
                                                <TableCell>
                                                    <Chip
                                                        label={log.action}
                                                        size="small"
                                                        sx={{
                                                            bgcolor: "#e0f2f1",
                                                            color: "#00897b",
                                                            fontWeight: 500,
                                                        }}
                                                    />
                                                </TableCell>
                                                <TableCell sx={{ color: "text.secondary" }}>
                                                    {log.service}
                                                </TableCell>
                                                <TableCell sx={{ color: "text.secondary" }}>
                                                    {new Date(log.createdAt).toLocaleString()}
                                                </TableCell>
                                            </TableRow>
                                        ))
                                    )}
                                </TableBody>
                            </Table>
                        </TableContainer>
                    </CardContent>
                </Card>
            </Container>
        </Box>
    );
};

export default AuditLogs;