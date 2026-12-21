import React, { useContext, useState } from 'react';
import withAuth from '../utils/withAuth';
import { useNavigate } from 'react-router-dom';
import "../App.css";
import { Button, IconButton, Snackbar, TextField } from '@mui/material';
import RestoreIcon from '@mui/icons-material/Restore';
import { AuthContext } from '../contexts/AuthContext';

function HomeComponent() {
    const navigate = useNavigate();
    const [meetingCode, setMeetingCode] = useState("");
    const [errorMessage, setErrorMessage] = useState("");
    const [openSnackbar, setOpenSnackbar] = useState(false);

    const { addToUserHistory } = useContext(AuthContext);

    const handleJoinVideoCall = async () => {
        const trimmedCode = meetingCode.trim();
        if (!trimmedCode) {
            setErrorMessage("Please enter a meeting code.");
            setOpenSnackbar(true);
            return;
        }

        try {
            await addToUserHistory(trimmedCode);
            navigate(`/${encodeURIComponent(trimmedCode)}`);
        } catch (err) {
            const msg = err?.response?.data?.message || "Failed to join meeting.";
            setErrorMessage(msg);
            setOpenSnackbar(true);
            if (err?.response?.status === 401) {
                localStorage.removeItem("token");
                navigate("/auth");
            }
        }
    };

    return (
        <>
            <div className="navBar">
                <div style={{ display: "flex", alignItems: "center" }}>
                    <h2>VideoMeet</h2>
                </div>

                <div style={{ display: "flex", alignItems: "center" }}>
                    <IconButton onClick={() => navigate("/history")} aria-label="Meeting history">
                        <RestoreIcon />
                    </IconButton>
                    <p>History</p>

                    <Button onClick={() => {
                        localStorage.removeItem("token");
                        navigate("/auth");
                    }}>
                        Logout
                    </Button>
                </div>
            </div>

            <div className="meetContainer">
                <div className="leftPanel">
                    <div>
                        <h2>Simple, Reliable Video Meetings From Anywhere</h2>

                        <div style={{ display: 'flex', gap: "10px" }}>
                            <TextField
                                value={meetingCode}
                                onChange={e => setMeetingCode(e.target.value)}
                                id="meeting-code-input"
                                label="Meeting Code"
                                variant="outlined"
                            />
                            <Button onClick={handleJoinVideoCall} variant='contained'>Join</Button>
                        </div>
                    </div>
                </div>
                <div className='rightPanel'>
                    <img srcSet={`${process.env.PUBLIC_URL}/logo3.png`} alt="Video call illustration" />
                </div>
            </div>

            <Snackbar
                open={openSnackbar}
                autoHideDuration={4000}
                onClose={() => setOpenSnackbar(false)}
                message={errorMessage}
            />
        </>
    );
}

export default withAuth(HomeComponent);