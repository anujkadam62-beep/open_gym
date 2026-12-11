"""SMTP STARTTLS delivery for verification, staff codes and password recovery."""
import os
import smtplib
import ssl
from email.message import EmailMessage
from urllib.parse import urlsplit


def configured():
    origin = urlsplit(os.environ.get("LOOPVEIL_PUBLIC_ORIGIN", ""))
    return bool(os.environ.get("LOOPVEIL_SMTP_HOST") and os.environ.get("LOOPVEIL_SMTP_FROM") and (
        origin.scheme == "https" and origin.hostname
        or origin.scheme == "http" and origin.hostname in {"localhost", "127.0.0.1", "::1"}
    ))


def send(recipient, subject, body):
    message = EmailMessage()
    message["From"] = os.environ["LOOPVEIL_SMTP_FROM"]
    message["To"] = recipient
    message["Subject"] = subject
    message.set_content(body)
    with smtplib.SMTP(os.environ["LOOPVEIL_SMTP_HOST"], int(os.environ.get("LOOPVEIL_SMTP_PORT", "587")), timeout=10) as smtp:
        smtp.starttls(context=ssl.create_default_context())
        if os.environ.get("LOOPVEIL_SMTP_USER"):
            smtp.login(os.environ["LOOPVEIL_SMTP_USER"], os.environ["LOOPVEIL_SMTP_PASSWORD"])
        smtp.send_message(message)


def send_reset(recipient, token):
    link = os.environ["LOOPVEIL_PUBLIC_ORIGIN"].rstrip("/") + "/reset#" + token
    send(recipient, "Reset your Loopveil password",
         f"Open this link to reset your Loopveil password within 30 minutes:\n\n{link}\n\n"
         "If you did not request a password reset, you can ignore this email.")


def send_verification(recipient, token):
    link = os.environ["LOOPVEIL_PUBLIC_ORIGIN"].rstrip("/") + "/verify#" + token
    send(recipient, "Verify your Loopveil email",
         f"Open this link in the browser where you started registration. It expires in 30 minutes.\n\n{link}\n\n"
         "If you did not start registration, you can ignore this email.")


def send_staff_code(recipient, code):
    send(recipient, "Your Loopveil staff verification code",
         f"Enter this code on the staff invitation page within 15 minutes: {code}\n\n"
         "If you did not request this code, you can ignore this email.")
