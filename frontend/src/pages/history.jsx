import React, { useContext, useEffect, useState } from 'react';
import { AuthContext } from '../contexts/AuthContext';
import { useNavigate } from 'react-router-dom';
import Card from '@mui/material/Card';
import CardContent from '@mui/material/CardContent';
import Typography from '@mui/material/Typography';
import HomeIcon from '@mui/icons-material/Home';
import { IconButton, Snackbar } from '@mui/material';
import withAuth from '../utils/withAuth';

function History() {
    const { getHistoryOfUser } = useContext(AuthContext);

    const [meetings, setMeetings] = useState([]);
    const [errorMessage, setErrorMessage] = useState("");
    const [openSnackbar, setOpenSnackbar] = useState(false);

    const routeTo = useNavigate();

    useEffect(() => {
        let isMounted = true;

        const fetchHistory = async () => {
            try {
                const history = await getHistoryOfUser();
                if (isMounted) {
                    setMeetings(Array.isArray(history) ? history : []);
                }
            } catch (err) {
                if (isMounted) {
                    const msg = err?.response?.data?.message || "Failed to load meeting history.";
                    setErrorMessage(msg);
                    setOpenSnackbar(true);
                    if (err?.response?.status === 401) {
                        localStorage.removeItem("token");
                        routeTo("/auth");
                    }
                }
            }
        };

        fetchHistory();

        return () => {
            isMounted = false;
        };
    // eslint-disable-next-line react-hooks/exhaustive-deps
    }, []);

    const formatDate = (dateString) => {
        const date = new Date(dateString);
        const day = date.getDate().toString().padStart(2, "0");
        const month = (date.getMonth() + 1).toString().padStart(2, "0");
        const year = date.getFullYear();

        return `${day}/${month}/${year}`;
    };

    return (
        <div>
            <IconButton onClick={() => routeTo("/home")} aria-label="Go to home">
                <HomeIcon />
            </IconButton>

            {meetings.length !== 0 ? (
                meetings.map((e, i) => (
                    <Card key={e._id || i} variant="outlined">
                        <CardContent>
                            <Typography sx={{ fontSize: 14 }} color="text.secondary" gutterBottom>
                                Code: {e.meetingCode}
                            </Typography>

                            <Typography sx={{ mb: 1.5 }} color="text.secondary">
                                Date: {formatDate(e.date)}
                            </Typography>
                        </CardContent>
                    </Card>
                ))
            ) : (
                <Typography sx={{ p: 2 }} color="text.secondary">
                    No meetings yet.
                </Typography>
            )}

            <Snackbar
                open={openSnackbar}
                autoHideDuration={4000}
                onClose={() => setOpenSnackbar(false)}
                message={errorMessage}
            />
        </div>
    );
}

export default withAuth(History);
